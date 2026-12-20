(function () {
  var root = document.getElementById('quote-builder');
  if (!root) return;
  var embedded = root.getAttribute('data-embedded') === 'true';
  var ICONS = {"ArrowLeft": "<path d=\"m12 19-7-7 7-7\"/><path d=\"M19 12H5\"/>", "ArrowRight": "<path d=\"M5 12h14\"/><path d=\"m12 5 7 7-7 7\"/>", "CalendarDays": "<path d=\"M8 2v4\"/><path d=\"M16 2v4\"/><rect width=\"18\" height=\"18\" x=\"3\" y=\"4\" rx=\"2\"/><path d=\"M3 10h18\"/><path d=\"M8 14h.01\"/><path d=\"M12 14h.01\"/><path d=\"M16 14h.01\"/><path d=\"M8 18h.01\"/><path d=\"M12 18h.01\"/><path d=\"M16 18h.01\"/>", "Check": "<path d=\"M20 6 9 17l-5-5\"/>", "CheckCircle2": "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m9 12 2 2 4-4\"/>", "ChevronLeft": "<path d=\"m15 18-6-6 6-6\"/>", "ChevronRight": "<path d=\"m9 18 6-6-6-6\"/>", "Home": "<path d=\"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8\"/><path d=\"M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\"/>", "MapPin": "<path d=\"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0\"/><circle cx=\"12\" cy=\"10\" r=\"3\"/>", "Phone": "<path d=\"M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384\"/>", "Sparkles": "<path d=\"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z\"/><path d=\"M20 2v4\"/><path d=\"M22 4h-4\"/><circle cx=\"4\" cy=\"20\" r=\"2\"/>"};
  function icon(name, size) {
    return '<svg class="lucide" xmlns="http://www.w3.org/2000/svg" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[name] + '</svg>';
  }
  function esc(value) {
    return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  var sizeOptions = [
    { id: 'small', label: 'Under 1,500 sq ft', detail: 'Cozy cottage or compact home', multiplier: 0.85 },
    { id: 'medium', label: '1,500–2,500 sq ft', detail: 'Most Lakeport family homes', multiplier: 1 },
    { id: 'large', label: '2,500–3,500 sq ft', detail: 'Room to stretch out', multiplier: 1.25 },
    { id: 'xl', label: '3,500+ sq ft', detail: 'A little extra room to shine', multiplier: 1.55 }
  ];
  var serviceOptions = [
    { id: 'house', name: 'House wash', desc: 'Gentle soft wash for siding, trim & soffits', base: 229 },
    { id: 'driveway', name: 'Driveway & concrete', desc: 'Lift oil, grime and years of buildup', base: 129 },
    { id: 'roof', name: 'Roof soft wash', desc: 'Treat black streaks without harsh pressure', base: 399 },
    { id: 'deck', name: 'Deck & fence', desc: 'Refresh outdoor wood, safely', base: 179 },
    { id: 'gutters', name: 'Gutter brightening', desc: 'Exterior streak removal & face brightening', base: 119 },
    { id: 'windows', name: 'Windows', desc: 'Crystal-clear exterior glass & frames', base: 99 }
  ];
  var drivePrices = { '1-car': 89, '2-car': 129, '3-car': 169 };

  function pad(n) { return String(n).padStart(2, '0'); }
  function toDateKey(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function formatDateInput(d) { return pad(d.getMonth() + 1) + '/' + pad(d.getDate()) + '/' + d.getFullYear(); }
  var longDate = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  var monthFormat = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' });

  var now = new Date();
  var state = {
    step: 1, size: 'medium', selected: [], drivewaySize: '2-car', submitted: false,
    name: '', phone: '', address: '', date: '', dateError: '', calendarOpen: false,
    displayedMonth: new Date(now.getFullYear(), now.getMonth(), 1)
  };

  function render(focusKey) {
    var s = state;
    var multiplier = 1;
    sizeOptions.forEach(function (o) { if (o.id === s.size) multiplier = o.multiplier; });
    var subtotal = s.selected.reduce(function (total, id) {
      var base = 0;
      if (id === 'driveway') base = drivePrices[s.drivewaySize];
      else serviceOptions.forEach(function (o) { if (o.id === id) base = o.base; });
      return total + Math.round(base * multiplier);
    }, 0);
    var discount = s.selected.length >= 3 ? 0.15 : s.selected.length === 2 ? 0.1 : 0;
    var total = Math.round(subtotal * (1 - discount));
    var startingPrice = Math.round(Math.min.apply(null, serviceOptions.map(function (o) { return o.base; }).concat([drivePrices['1-car']])) * multiplier);
    var selectedDateLabel = s.date ? longDate.format(new Date(s.date + 'T12:00:00')) : '';

    if (s.submitted) {
      root.className = 'quote-card quote-success' + (embedded ? ' quote-embedded' : '');
      root.innerHTML = '<span class="success-icon">' + icon('CheckCircle2', 38) + '</span><span class="eyebrow"><span></span> Estimate preview ready</span><h2>You\'re one step closer to a brighter home.</h2><p>Thanks, ' + esc(s.name.split(' ')[0] || 'neighbor') + '! Your estimate is ready. This static concept site does not send or store booking details; call (555) 728-3340 to confirm your preferred date and final on-site price.</p><p class="success-date">Preferred date: ' + esc(selectedDateLabel) + '</p><div class="success-total"><span>Your estimated total</span><strong>$' + total + '</strong></div><a class="btn btn-aqua" href="tel:5557283340">' + icon('Phone', 17) + ' Questions? Call (555) 728-3340</a>';
      return;
    }

    var step = s.step;
    var stepTitle = step === 1 ? 'First, how big is your home?' : step === 2 ? 'What can we make sparkle?' : 'Where should we send your estimate?';
    var stepText = step === 1 ? 'This helps us size up your project.' : step === 2 ? 'Pick everything you would like us to clean.' : 'We’ll reach out to confirm a convenient time.';
    var h = '';
    h += '<div class="quote-top"><span class="eyebrow"><span></span> YOUR FREE INSTANT ESTIMATE</span><span class="step-count">STEP ' + step + ' <i></i> 3</span></div>';
    h += '<div class="progress-track" role="progressbar" aria-label="Quote steps" aria-valuemin="1" aria-valuemax="3" aria-valuenow="' + step + '"><span style="width: ' + (step / 3 * 100) + '%;"></span></div>';
    h += '<div class="quote-content"><div class="quote-question"><div><span class="question-number">0' + step + '</span><h2>' + stepTitle + '</h2><p>' + stepText + '</p></div>' + (step === 1 ? '<span class="quote-home-icon">' + icon('Home', 26) + '</span>' : '') + '</div>';

    if (step === 1) {
      h += '<div class="size-options">' + sizeOptions.map(function (o) {
        var on = s.size === o.id;
        return '<button class="size-option' + (on ? ' selected' : '') + '" data-action="size" data-id="' + o.id + '" data-fk="size-' + o.id + '" aria-pressed="' + on + '"><span class="radio-dot"></span><span><strong>' + o.label + '</strong><small>' + o.detail + '</small></span>' + (on ? icon('Check', 17) : '') + '</button>';
      }).join('') + '</div>';
    }

    if (step === 2) {
      h += '<div class="service-options">' + serviceOptions.map(function (o) {
        var on = s.selected.indexOf(o.id) !== -1;
        return '<label class="service-option' + (on ? ' selected' : '') + '"><input class="visually-hidden-checkbox" type="checkbox" data-service="' + o.id + '" data-fk="svc-' + o.id + '"' + (on ? ' checked' : '') + '><span class="service-check" aria-hidden="true">' + (on ? icon('Check', 14) : '') + '</span><span class="service-option-copy"><strong>' + o.name.replace(/&/g, '&amp;') + '</strong><small>' + o.desc.replace(/&/g, '&amp;') + '</small></span><span class="service-price">from $' + Math.round(o.base * multiplier) + '</span></label>';
      }).join('') + '</div>';
      if (s.selected.indexOf('driveway') !== -1) {
        h += '<div class="driveway-select"><label for="driveway-size">Driveway size</label><select id="driveway-size" data-fk="driveway-size">' + ['1-car', '2-car', '3-car'].map(function (k) {
          return '<option value="' + k + '"' + (s.drivewaySize === k ? ' selected' : '') + '>' + k + ' · $' + Math.round(drivePrices[k] * multiplier) + '</option>';
        }).join('') + '</select></div>';
      }
      if (s.selected.length > 0) {
        h += '<p class="bundle-note">' + icon('Sparkles', 15) + (discount > 0 ? Math.round(discount * 100) + '% bundle discount applied' : 'Add one more service for 10% off') + '</p>';
      }
    }

    if (step === 3) {
      var today = new Date();
      var localToday = toDateKey(today);
      var dm = s.displayedMonth;
      var firstWeekday = new Date(dm.getFullYear(), dm.getMonth(), 1).getDay();
      var daysInMonth = new Date(dm.getFullYear(), dm.getMonth() + 1, 0).getDate();
      var currentMonth = new Date(today.getFullYear(), today.getMonth(), 1);
      var canPrev = dm.getTime() > currentMonth.getTime();
      var cells = '';
      for (var i = 0; i < 42; i++) {
        var day = i - firstWeekday + 1;
        if (!(day > 0 && day <= daysInMonth)) { cells += '<span class="calendar-empty" aria-hidden="true"></span>'; continue; }
        var candidate = new Date(dm.getFullYear(), dm.getMonth(), day);
        var key = toDateKey(candidate);
        var picked = s.date === key;
        cells += '<button class="calendar-date' + (picked ? ' selected' : '') + '" type="button" data-action="pick-date" data-date="' + key + '" aria-label="' + longDate.format(candidate) + '" aria-pressed="' + picked + '"' + (key < localToday ? ' disabled' : '') + '>' + day + '</button>';
      }
      var popover = '';
      if (s.calendarOpen) {
        popover = '<div class="calendar-popover" id="preferred-date-calendar" role="dialog" aria-label="Choose a preferred service date"><div class="calendar-header"><button type="button" data-action="prev-month" data-fk="prev-month" aria-label="Previous month"' + (canPrev ? '' : ' disabled') + '>' + icon('ChevronLeft', 16) + '</button><strong aria-live="polite">' + monthFormat.format(dm) + '</strong><button type="button" data-action="next-month" data-fk="next-month" aria-label="Next month">' + icon('ChevronRight', 16) + '</button></div><div class="calendar-weekdays" aria-hidden="true">' + ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(function (d) { return '<span>' + d + '</span>'; }).join('') + '</div><div class="calendar-grid">' + cells + '</div></div>';
      }
      h += '<form id="booking-details" class="booking-fields">'
        + '<label>Full name<input required autocomplete="name" placeholder="Your name" data-field="name" value="' + esc(s.name) + '"></label>'
        + '<label>Phone number<input required type="tel" autocomplete="tel" placeholder="(555) 000-0000" data-field="phone" value="' + esc(s.phone) + '"></label>'
        + '<label class="field-full">Service address<input required autocomplete="street-address" placeholder="123 Lakeview Drive, Lakeport" data-field="address" value="' + esc(s.address) + '"></label>'
        + '<div class="field-full date-field"><label for="preferred-date">Preferred service date</label><div class="date-wrap">'
        + '<input id="preferred-date" data-fk="preferred-date" data-action="open-calendar" type="text" value="' + (s.date ? formatDateInput(new Date(s.date + 'T12:00:00')) : '') + '" placeholder="Select a date" readonly aria-required="true" aria-invalid="' + Boolean(s.dateError) + '"' + (s.dateError ? ' aria-describedby="preferred-date-error"' : '') + ' aria-haspopup="dialog" aria-expanded="' + s.calendarOpen + '"' + (s.calendarOpen ? ' aria-controls="preferred-date-calendar"' : '') + '>'
        + '<button class="calendar-trigger" type="button" data-action="toggle-calendar" data-fk="calendar-trigger" aria-label="' + (s.calendarOpen ? 'Close date picker' : 'Open date picker') + '" aria-expanded="' + s.calendarOpen + '"' + (s.calendarOpen ? ' aria-controls="preferred-date-calendar"' : '') + '>' + icon('CalendarDays', 18) + '</button>'
        + popover + '</div>'
        + (s.dateError ? '<span class="date-error" id="preferred-date-error" role="alert">' + s.dateError + '</span>' : '')
        + '</div><p class="booking-note">' + icon('MapPin', 15) + ' Serving Lakeport, Clear Lake, Kelseyville, Nice &amp; Upper Lake.</p></form>';
    }
    h += '</div>';

    h += '<div class="quote-total"><div><span>' + (s.selected.length ? 'Estimated price' : 'Services start at') + '</span><small>' + (s.selected.length ? 'Confirmed on site · no obligation' : 'Choose services to build your total') + '</small></div><strong>' + (s.selected.length ? '$' + total : 'From $' + startingPrice) + '</strong></div>';

    h += '<div class="quote-actions">';
    h += step > 1 ? '<button class="btn btn-quiet" data-action="back" data-fk="back">' + icon('ArrowLeft', 16) + ' Back</button>' : '<span class="secure-note">' + icon('CheckCircle2', 15) + ' Free, no-pressure estimate</span>';
    if (step < 3) {
      h += '<button class="btn btn-aqua" data-action="next" data-fk="next"' + (step === 2 && s.selected.length === 0 ? ' disabled' : '') + '>' + (step === 1 ? 'Choose services' : 'Continue to booking') + ' ' + icon('ArrowRight', 17) + '</button>';
    } else {
      h += '<button form="booking-details" type="submit" class="btn btn-aqua" data-fk="next">Request my estimate ' + icon('ArrowRight', 17) + '</button>';
    }
    h += '</div>';
    if (step === 2) h += '<p class="included-note">All services include careful prep, plant protection &amp; a final walkthrough.</p>';

    root.className = 'quote-card' + (embedded ? ' quote-embedded' : '');
    root.innerHTML = h;
    if (focusKey) {
      var target = root.querySelector('[data-fk="' + focusKey + '"]');
      if (target && !target.disabled) target.focus();
    }
  }

  root.addEventListener('click', function (event) {
    var el = event.target.closest('[data-action]');
    if (!el || !root.contains(el)) return;
    var action = el.getAttribute('data-action');
    var s = state;
    if (action === 'size') { s.size = el.getAttribute('data-id'); render('size-' + s.size); }
    else if (action === 'next') { s.step += 1; render('next'); }
    else if (action === 'back') { s.step -= 1; render('back'); }
    else if (action === 'open-calendar') { s.calendarOpen = true; render('preferred-date'); }
    else if (action === 'toggle-calendar') { s.calendarOpen = !s.calendarOpen; render('calendar-trigger'); }
    else if (action === 'prev-month') { s.displayedMonth = new Date(s.displayedMonth.getFullYear(), s.displayedMonth.getMonth() - 1, 1); render('prev-month'); }
    else if (action === 'next-month') { s.displayedMonth = new Date(s.displayedMonth.getFullYear(), s.displayedMonth.getMonth() + 1, 1); render('next-month'); }
    else if (action === 'pick-date') { s.date = el.getAttribute('data-date'); s.dateError = ''; s.calendarOpen = false; render('preferred-date'); }
  });

  root.addEventListener('change', function (event) {
    var el = event.target;
    var s = state;
    if (el.hasAttribute('data-service')) {
      var id = el.getAttribute('data-service');
      var i = s.selected.indexOf(id);
      if (i === -1) s.selected.push(id); else s.selected.splice(i, 1);
      render('svc-' + id);
    } else if (el.id === 'driveway-size') {
      s.drivewaySize = el.value;
      render('driveway-size');
    }
  });

  root.addEventListener('input', function (event) {
    var field = event.target.getAttribute('data-field');
    if (field) state[field] = event.target.value;
  });

  root.addEventListener('submit', function (event) {
    event.preventDefault();
    if (!state.date) {
      state.dateError = 'Choose a preferred date from the calendar.';
      state.calendarOpen = true;
      render('next');
      return;
    }
    state.submitted = true;
    render();
  });

  root.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && event.target.closest && event.target.closest('.calendar-popover')) {
      state.calendarOpen = false;
      render('preferred-date');
    }
  });

  render();
})();
