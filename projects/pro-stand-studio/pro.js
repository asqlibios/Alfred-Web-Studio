(() => {
  const {designs, projects, services} = window.SITE_BRAND;
  const form = document.querySelector('#planner-form');
  const fields = form.elements;
  const rent = document.querySelector('#rent-fields');
  const area = document.querySelector('#area');
  const footprint = document.querySelector('#footprint');
  const duration = document.querySelector('#duration');
  const linkedProject = projects.find(project => project.id === new URLSearchParams(location.search).get('project'));
  const projectSelection = document.querySelector('#project-selection');
  if (linkedProject) {
    projectSelection.textContent = 'المشروع المرجعي: ' + linkedProject.title;
    projectSelection.hidden = false;
    fields.designStatus.value = 'عندي مرجع بصري';
  }
  const proceed = document.querySelector('#use-plan');
  const number = new Intl.NumberFormat('ar-SA',{maximumFractionDigits:2});

  const allowed = {
    custom: ['open','modular','retail','desk'],
    buy: ['open','modular'],
    rent: ['modular','open'],
    retail: ['retail','desk','open'],
    fixture: ['desk','retail']
  };

  function updateLayout(preferred) {
    const choices = allowed[fields.service.value];
    const current = choices.includes(preferred) ? preferred : choices[0];
    fields.layout.replaceChildren(...choices.map(id => {
      const design = designs.find(item => item.id === id);
      return new Option(design.name, id, false, id === current);
    }));
  }

  function update() {
    const width = fields.width.valueAsNumber;
    const depth = fields.depth.valueAsNumber;
    const valid = fields.width.validity.valid && fields.depth.validity.valid;
    const selection = designs.find(item => item.id === fields.layout.value);
    area.value = valid ? number.format(width * depth) + ' م²' : 'أدخل أبعادًا صالحة';
    document.querySelector('#axis-label').textContent = valid ? width + ' × ' + depth + ' m' : '';
    document.querySelector('#shape-label').textContent = selection.name;
    footprint.dataset.layout = selection.id;
    const ratio = valid ? 175 / Math.max(width, depth) : 0;
    footprint.style.setProperty('--w', (valid ? Math.max(18, width * ratio) : 100) + 'px');
    footprint.style.setProperty('--d', (valid ? Math.max(18, depth * ratio) : 70) + 'px');
    rent.hidden = fields.service.value !== 'rent';
    fields.rentalStart.required = fields.rentalEnd.required = !rent.hidden;
    fields.rentalStart.disabled = fields.rentalEnd.disabled = rent.hidden;
    fields.rentalEnd.min = fields.rentalStart.value;
    const days = (fields.rentalEnd.valueAsNumber - fields.rentalStart.valueAsNumber) / 86400000;
    duration.value = !rent.hidden && days >= 0 ? 'مدة الحجز: ' + number.format(days + 1) + ' يوم (شامل البداية والنهاية)' : '';
  }

  function choose(service, design) {
    fields.service.value = service;
    updateLayout(design?.id);
    if (design) {
      fields.width.value = design.width;
      fields.depth.value = design.depth;
      fields.designStatus.value = 'عندي مرجع بصري';
    }
    if (service === 'retail' || service === 'fixture') fields.locationType.value = 'مول أو متجر';
    else fields.locationType.value = 'معرض';
    update();
    document.querySelector('#planner').scrollIntoView({block:'start'});
    fields.service.focus({preventScroll:true});
  }

  const serviceImage = document.querySelector('#service-image');
  const serviceImages = [projects[0].design, projects[5].design, projects[1].built, projects[2].design, projects[4].built];
  const spotlight = document.querySelector('#service-spotlight');
  const spotlightCopy = document.querySelector('#service-spotlight-copy');
  document.querySelectorAll('[data-plan-service]').forEach((button,index) => {
    const preview = () => {
      if (serviceImage.getAttribute('src') !== serviceImages[index]) serviceImage.src = serviceImages[index];
      spotlight.textContent = services[index][1];
      spotlightCopy.textContent = services[index][2];
      document.querySelectorAll('[data-plan-service]').forEach(item => item.classList.toggle('service-previewed',item===button));
    };
    button.addEventListener('pointerenter',preview);
    button.addEventListener('focus',preview);
    button.addEventListener('click', () => choose(button.dataset.planService));
  });
  form.addEventListener('input', event => {
    if (event.target === fields.service) updateLayout(fields.layout.value);
    update();
  });
  form.addEventListener('submit', event => { event.preventDefault(); proceed.click(); });
  proceed.addEventListener('click', event => {
    if (!form.reportValidity()) {
      event.stopImmediatePropagation();
      return;
    }
    const values = new FormData(form);
    const plan = Object.fromEntries(['width','depth','locationType','designStatus','rentalStart','rentalEnd'].map(key => [key,values.get(key)]));
    plan.services = values.getAll('addons');
    proceed.dataset.quote = fields.service.value;
    proceed.dataset.reference = linkedProject
      ? linkedProject.title + ' — Sevent'
      : 'تكوين مطلوب: ' + designs.find(item => item.id === fields.layout.value).name;
    proceed.dataset.plan = JSON.stringify(plan);
    proceed.dataset.planRevision = String(Date.now());
  });

  const inspect = document.querySelector('a[href="#inspect"]');
  inspect.addEventListener('click', () => {
    const button = document.querySelector('[data-hero-view="0"]');
    button.click();button.focus({preventScroll:true});
  });
  updateLayout();
  update();

})();

