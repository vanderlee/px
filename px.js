/*! px
 * Copyright (c) 2011-2026 Martijn W. van der Lee
 * Licensed under the MIT.
 */
/* Measure an amount of CSS3 units in pixels, relative to a specified context if available.
 * Based on http://www.filamentgroup.com/lab/update_jquery_plugin_for_retaining_scalable_interfaces_with_pixel_to_em_con/
 */

(function (root) {
    'use strict';

    function px(size, context) {
        var document = context ? context.ownerDocument : root.document;
        var viewport = document.documentElement;
        context = context || document.body || viewport;

        function measure(parent, styles, property) {
            var probe = document.createElement('span');
            probe.style.cssText = 'all: unset; position: absolute; visibility: hidden; ' +
                'box-sizing: content-box; margin: 0; padding: 0; border: 0; ' + styles;
            parent.appendChild(probe);
            try {
                return parseFloat(document.defaultView.getComputedStyle(probe)[property]);
            } finally {
                probe.remove();
            }
        }

        function _measureRelativeUnit(unit, parent) {
            return measure(parent, 'height: 100' + unit, 'height') / 100;
        }

        function _measureFontSize(name, parent) {
            return measure(parent, 'font-size: ' + name, 'fontSize');
        }

        function _measureBorderWidth(width) {
            return measure(document.body || viewport, 'border-top: ' + width + ' solid', 'borderTopWidth');
        }

        var inch = 96;
		var m		= /^([-+]?\d*\.?\d*)(\D*)$/i.exec(size),
			length	= (size && m != null && m[1])? m[1] : 1,
			unit	= ((size && m != null && m[2])? m[2] : 'em').toLowerCase(),
			px		= 0;

		switch (unit) {
		// absolute units
			case 'px':	px = 1;				break;			
			case 'in':	px = inch;			break;
			case 'cm':	px = inch / 2.54;	break;
			case 'mm':	px = inch / 25.4;	break;
			case 'pt':	px = inch / 72;		break;
			case 'pc':	px = inch / 6;		break;

		// relative units
			case 'em':
			case 'ex':
			case 'rem':
			case 'ch':
				px = _measureRelativeUnit(unit, context);
				break;
				
		// viewport dimensions
			case 'vw':
				px = viewport.clientWidth / 100.;
				break;
			case 'vh':
				px = viewport.clientHeight / 100.;
				break;
			case 'vm':
			case 'vmin':
				px = Math.min(viewport.clientWidth, viewport.clientHeight) / 100.;
				break;
			case 'vd':	// non-CSS3!
				var w = viewport.clientWidth;
				var h = viewport.clientHeight;
				px = Math.sqrt((w * w) + (h * h)) / 100.;
				break;
			case 'vmax':	// Not supported on IE
				px = Math.max(viewport.clientWidth, viewport.clientHeight) / 100.;
				break;
				
		// border - plain name
			case 'thin':
			case 'thick':
				px = _measureBorderWidth(unit);
				break;
				
		// border - "border-" prefix
			case 'border-thin':
			case 'border-medium':
			case 'border-thick':
				px = _measureBorderWidth(unit.substr(7));
				break;
				
		// font-size - percentage
			case '%':
				px = _measureRelativeUnit('em', context) / 100.;	// 1/100th of 1em
				break;
				
		// font-size - plain names (no context)
			case 'xx-small':
			case 'x-small':
			case 'small':
			case 'medium':
			case 'large':
			case 'x-large':
			case 'xx-large':
		// font-size - plain names (uses context)
			case 'smaller':
			case 'larger':
			case 'initial':
				px = _measureFontSize(unit, context);
				break;
				
		// unknown unit
			default:	
				throw 'Unknown unit "'+unit+'"'; 
		}
		
		return length * px;
    }

    px.install = function ($) {
        $.fn.px = function (size) {
            return px(size, this[0]);
        };
        $.px = function (size) {
            return px(size);
        };
    };

    if (typeof module === 'object' && module.exports) {
        module.exports = px;
    } else {
        root.px = px;
    }
    if (root.jQuery) {
        px.install(root.jQuery);
    }
})(typeof window === 'undefined' ? globalThis : window);
