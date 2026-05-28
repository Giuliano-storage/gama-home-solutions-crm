import {
    can,
    createAppointment,
    createClient,
    createJob,
    deleteClient as deleteClientRecord,
    deleteLead,
    getInitialData,
    getSession,
    login,
    updateClient,
    updateLead,
    uploadPhoto,
} from './services/api.js';

const services = [
    'Drywall',
    'Flooring',
    'Pintura',
    'Puertas',
    'Ventanas',
    'Baños',
    'Handyman general',
];

const navItems = [
    ['dashboard', 'Dashboard', 'M3 13h8V3H3v10Zm10 8h8V3h-8v18ZM3 21h8v-6H3v6Zm10 0h8v-6h-8v6Z'],
    ['clients', 'Clientes', 'M16 11a4 4 0 1 0-8 0 4 4 0 0 0 8 0ZM4 21a8 8 0 0 1 16 0H4Z'],
    ['leads', 'Leads', 'M4 5h16v4H4V5Zm0 6h10v4H4v-4Zm0 6h16v2H4v-2Z'],
    ['jobs', 'Trabajos', 'M8 7V5a3 3 0 0 1 6 0v2h4a2 2 0 0 1 2 2v10H4V9a2 2 0 0 1 2-2h2Zm2 0h2V5a1 1 0 1 0-2 0v2Z'],
    ['estimates', 'Estimados', 'M6 3h12v18H6V3Zm3 4h6v2H9V7Zm0 4h6v2H9v-2Zm0 4h4v2H9v-2Z'],
    ['gallery', 'Galeria', 'M4 5h16v14H4V5Zm2 2v8l3-3 3 3 3-4 3 4V7H6Z'],
    ['calendar', 'Calendario', 'M7 2h2v3H7V2Zm8 0h2v3h-2V2ZM4 6h16v15H4V6Zm2 5h3V8H6v3Z'],
    ['finance', 'Finanzas', 'M12 2v20M17 6H9.5a3.5 3.5 0 0 0 0 7H14a3.5 3.5 0 1 1 0 7H6'],
    ['settings', 'Config', 'M19 13.5a7.8 7.8 0 0 0 .1-1.5 7.8 7.8 0 0 0-.1-1.5l2-1.5-2-3.5-2.4 1a8 8 0 0 0-2.6-1.5L13.7 2h-4l-.4 2.5A8 8 0 0 0 6.7 6L4.3 5 2.3 8.5l2 1.5a7.8 7.8 0 0 0-.1 1.5c0 .5 0 1 .1 1.5l-2 1.5 2 3.5 2.4-1a8 8 0 0 0 2.6 1.5l.4 2.5h4l.4-2.5a8 8 0 0 0 2.6-1.5l2.4 1 2-3.5-2.1-1.5ZM12 15.5A3.5 3.5 0 1 1 12 8a3.5 3.5 0 0 1 0 7.5Z'],
];

const primaryMobileNavIds = ['dashboard', 'clients', 'leads', 'jobs'];
const moreIconPath = 'M5 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm7 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm7 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z';

const initialState = {
    activeView: 'dashboard',
    calendarView: 'week',
    selectedClientId: null,
    theme: 'light',
    company: {
        name: 'Gama Home Solutions LLC',
        phone: '(732) 555-0188',
        email: 'office@gamahomesolutions.com',
        address: 'New Jersey service area',
        logoText: 'GAMA',
    },
    users: [],
    prices: [],
    clients: [],
    leads: [],
    jobs: [],
    estimates: [],
    appointments: [],
    expenses: [],
    photos: [],
    apiError: null,
};

let state = loadState();
let currentEstimate = {};

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

function closeDialog(dialog) {
    if (!dialog) return;

    try {
        if (dialog.open) dialog.close();
    } catch {
        dialog.removeAttribute('open');
    }
}

function loadState() {
    return structuredClone(initialState);
}

function saveState() {
}

function money(value) {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value || 0);
}

function shortDate(value) {
    return new Intl.DateTimeFormat('es-US', { month: 'short', day: 'numeric' }).format(new Date(`${value}T12:00:00`));
}

function icon(path) {
    return `<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="${path}" fill="currentColor"></path></svg>`;
}

function clientName(id) {
    return state.clients.find(client => client.id === id)?.name || 'Cliente sin asignar';
}

function primaryValue(data, key) {
    if (Array.isArray(data)) {
        return (data.find(item => item.primary) || data[0] || {})[key] || '';
    }

    return data?.[key] || '';
}

function phoneForDisplay(record) {
    return record.phoneNumber || primaryValue(record.phoneNumberData, 'phoneNumber');
}

function emailForDisplay(record) {
    return record.emailAddress || primaryValue(record.emailAddressData, 'emailAddress');
}

function phoneForEspo(value) {
    const raw = String(value || '').trim();
    const digits = raw.replace(/\D/g, '');

    if (!raw) return '';
    if (raw.startsWith('+')) return `+${digits}`;
    if (digits.length === 10) return `+1${digits}`;
    if (digits.length === 11 && digits.startsWith('1')) return `+${digits}`;

    return raw;
}

function normalizeClient(record) {
    return {
        id: record.id,
        name: record.name || '',
        status: record.status || 'Prospecto',
        phone: phoneForDisplay(record),
        email: emailForDisplay(record),
        address: record.addressStreet || record.address || '',
        source: record.source || 'Otro',
        notes: record.notes || '',
        history: String(record.contactHistory || '').split('\n').filter(Boolean),
    };
}

function normalizeLead(record) {
    return {
        id: record.id,
        name: record.name || '',
        source: record.source || 'Otro',
        phone: record.phoneNumber || '',
        service: record.service || '',
        status: record.status || 'Nuevo',
        value: Number(record.estimatedValue || 0),
        clientId: record.clientId || null,
    };
}

function normalizeJob(record) {
    return {
        id: record.id,
        clientId: record.clientId || null,
        service: record.service || '',
        status: record.status || 'Pendiente',
        startDate: record.startDate || '',
        endDate: record.endDate || '',
        budget: Number(record.budget || 0),
        paid: Number(record.paid || 0),
        expenses: 0,
        notes: record.notes || '',
        photos: [],
    };
}

function normalizeAppointment(record) {
    return {
        id: record.id,
        clientId: record.clientId || null,
        type: record.type || 'Estimado',
        date: record.date || '',
        time: record.time || '',
        notes: record.notes || '',
    };
}

function normalizeExpense(record) {
    return {
        id: record.id,
        label: record.name || record.category || '',
        amount: Number(record.amount || 0),
        jobId: record.jobId || null,
    };
}

function clientPayloadFromForm(form) {
    const name = String(form.get('name') || '').trim();
    const address = String(form.get('address') || '').trim();
    const notes = String(form.get('notes') || '').trim();

    return {
        name,
        status: form.get('status'),
        phoneNumber: phoneForEspo(form.get('phone')),
        emailAddress: String(form.get('email') || '').trim(),
        addressStreet: address,
        source: form.get('source'),
        notes,
    };
}

function selectedClientId(form) {
    return String(form.get('client') || '').trim();
}

function formReady(form) {
    return !form.reportValidity || form.reportValidity();
}

function statusClass(value) {
    return {
        'Pendiente': 'pending',
        'Nuevo': 'new',
        'En progreso': 'progress',
        'Contactado': 'contacted',
        'Estimado enviado': 'progress',
        'Completado': 'done',
        'Aprobado': 'approved',
        'Pagado': 'paid',
        'Perdido': 'lost',
        'Cancelado': 'cancelled',
        'Pendiente de pago': 'unpaid',
    }[value] || '';
}

function photoStyle(seed = 0) {
    const palettes = [
        'linear-gradient(135deg, #c6d5ca 0%, #f4c78d 48%, #6f8f86 100%)',
        'linear-gradient(135deg, #d3dae7 0%, #9ac1b7 45%, #435f6a 100%)',
        'linear-gradient(135deg, #e1c8a7 0%, #b1cfbd 48%, #34716b 100%)',
        'linear-gradient(135deg, #cdd4d8 0%, #e8e1ce 52%, #748c6f 100%)',
        'linear-gradient(135deg, #e4d5bb 0%, #8bb7c7 48%, #2f5f79 100%)',
    ];

    return palettes[seed % palettes.length];
}

function renderNavigation() {
    const renderButton = item => {
        const [id, label, svgPath] = item;
        return `<button class="nav-item ${state.activeView === id ? 'is-active' : ''}" data-nav="${id}">
            ${icon(svgPath)}<span>${label}</span>
        </button>`;
    };

    $('#desktopNav').innerHTML = navItems.map(renderButton).join('');
    const primaryItems = navItems.filter(item => primaryMobileNavIds.includes(item[0]));
    const secondaryItems = navItems.filter(item => !primaryMobileNavIds.includes(item[0]));
    const isMoreActive = secondaryItems.some(item => item[0] === state.activeView);

    $('#mobileNav').innerHTML = primaryItems.map(renderButton).join('') + `
        <button class="nav-item ${isMoreActive ? 'is-active' : ''}" data-action="toggle-mobile-more" aria-expanded="false">
            ${icon(moreIconPath)}<span>Mas</span>
        </button>
    `;

    $('#mobileMoreNav').innerHTML = secondaryItems.map(renderButton).join('');
}

function renderDashboard() {
    const monthIncome = state.jobs.reduce((sum, job) => sum + job.paid, 0);
    const completed = state.jobs.filter(job => job.status === 'Completado').length;
    const active = state.jobs.filter(job => job.status === 'En progreso' || job.status === 'Pendiente').length;
    const angi = state.clients.filter(client => client.source === 'Angi').length + state.leads.filter(lead => lead.source === 'Angi').length;
    const metrics = [
        ['Total de clientes', state.clients.length, '+2 esta semana'],
        ['Leads nuevos', state.leads.filter(lead => lead.status === 'Nuevo').length, 'Incluye Angi'],
        ['Trabajos activos', active, 'Pendientes y en progreso'],
        ['Trabajos completados', completed, 'Mes actual'],
        ['Ingresos del mes', money(monthIncome), 'Pagos recibidos'],
        ['Estimados pendientes', state.leads.filter(lead => lead.status === 'Estimado enviado').length, 'Esperando respuesta'],
        ['Citas proximas', state.appointments.length, 'Proximos 7 dias'],
        ['Clientes desde Angi', angi, 'Clientes y leads'],
    ];

    $('#metricGrid').innerHTML = metrics.map(([label, value, note]) => `
        <article class="metric-card">
            <span>${label}<b>•</b></span>
            <strong>${value}</strong>
            <small>${note}</small>
        </article>
    `).join('');

    $('#activeJobs').innerHTML = state.jobs.length ? state.jobs
        .filter(job => job.status !== 'Cancelado')
        .slice(0, 5)
        .map(job => `
            <article class="job-row">
                <div>
                    <strong>${job.service} - ${clientName(job.clientId)}</strong>
                    <p>${shortDate(job.startDate)} a ${shortDate(job.endDate)} · ${job.notes}</p>
                </div>
                <span class="status ${statusClass(job.status)}">${job.status}</span>
            </article>
        `).join('') : '<p>No hay trabajos cargados desde EspoCRM.</p>';

    $('#upcomingAppointments').innerHTML = state.appointments.length ? state.appointments
        .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))
        .map(item => `
            <article class="timeline-item">
                <strong>${shortDate(item.date)} · ${item.time} · ${item.type}</strong>
                <p>${clientName(item.clientId)} · ${item.notes}</p>
            </article>
        `).join('') : '<p>No hay citas cargadas desde EspoCRM.</p>';

    const sourceCounts = [...state.clients, ...state.leads].reduce((acc, item) => {
        acc[item.source] = (acc[item.source] || 0) + 1;
        return acc;
    }, {});
    const maxSource = Math.max(...Object.values(sourceCounts), 1);

    $('#sourceChart').innerHTML = Object.entries(sourceCounts).map(([source, count]) => `
        <div class="source-bar">
            <strong>${source} · ${count}</strong>
            <div><i style="width:${(count / maxSource) * 100}%"></i></div>
        </div>
    `).join('');

    $('#financeSummary').innerHTML = financeCards().slice(0, 3).join('');
}

function renderClients() {
    const query = $('#clientSearch')?.value?.toLowerCase() || '';
    const filter = $('#clientStatusFilter')?.value || 'all';
    const clients = state.clients.filter(client => {
        const haystack = `${client.name} ${client.phone} ${client.email} ${client.address}`.toLowerCase();
        return haystack.includes(query) && (filter === 'all' || client.status === filter);
    });

    $('#clientCount').textContent = clients.length;
    $('#clientList').innerHTML = clients.map(client => `
        <button class="record-card ${state.selectedClientId === client.id ? 'is-active' : ''}" data-select-client="${client.id}">
            <div>
                <strong>${client.name}</strong>
                <p>${client.phone} · ${client.address}</p>
            </div>
            <span class="tag">${client.source}</span>
        </button>
    `).join('') || '<p>No hay clientes con ese filtro.</p>';

    const selected = state.clients.find(client => client.id === state.selectedClientId) || clients[0] || state.clients[0];
    if (!selected) {
        $('#clientProfile').innerHTML = `
            <div class="note-block">
                <span>Clientes</span>
                No hay clientes registrados todavia.
            </div>
            <button class="primary-action" style="margin-top:12px;width:100%" data-action="open-client">Nuevo cliente</button>
        `;

        return;
    }

    state.selectedClientId = selected.id;
    $('#clientProfile').innerHTML = `
        <div class="profile-head">
            <div class="avatar">${selected.name.split(' ').map(part => part[0]).slice(0, 2).join('')}</div>
            <div>
                <h2>${selected.name}</h2>
                <span class="status">${selected.status}</span>
            </div>
            <div class="profile-actions">
                <button class="secondary-action" data-edit-client="${selected.id}">Editar</button>
                <button class="icon-button danger-action" data-delete-client="${selected.id}" aria-label="Eliminar cliente">×</button>
            </div>
        </div>
        <div class="info-grid">
            <div><span>Telefono</span>${selected.phone}</div>
            <div><span>Email</span>${selected.email}</div>
            <div><span>Direccion</span>${selected.address}</div>
            <div><span>Fuente</span>${selected.source}</div>
        </div>
        <div class="note-block" style="margin-top:12px">
            <span>Notas internas</span>${selected.notes}
        </div>
        <div class="note-block" style="margin-top:12px">
            <span>Historial de contacto</span>
            <ul>${selected.history.map(item => `<li>${item}</li>`).join('')}</ul>
        </div>
    `;
}

function openClientModal(clientId = null) {
    const form = $('#clientForm');
    form.reset();
    form.elements.id.value = '';
    $('#clientModalTitle').textContent = 'Nuevo cliente';
    $('#clientSubmitButton').textContent = 'Guardar cliente';

    if (clientId) {
        const client = state.clients.find(item => item.id === clientId);

        if (client) {
            form.elements.id.value = client.id;
            form.elements.name.value = client.name;
            form.elements.status.value = client.status;
            form.elements.phone.value = client.phone;
            form.elements.email.value = client.email === 'Sin email' ? '' : client.email;
            form.elements.address.value = client.address === 'Direccion pendiente' ? '' : client.address;
            form.elements.source.value = client.source;
            form.elements.notes.value = client.notes === 'Sin notas internas.' ? '' : client.notes;
            $('#clientModalTitle').textContent = 'Editar cliente';
            $('#clientSubmitButton').textContent = 'Guardar cambios';
        }
    }

    $('#clientModal').showModal();
}

function renderLeads() {
    const statuses = ['Nuevo', 'Contactado', 'Estimado enviado', 'Aprobado', 'Perdido'];
    $('#leadBoard').innerHTML = statuses.map(status => {
        const leads = state.leads.filter(lead => lead.status === status);
        return `
            <section class="kanban-column">
                <div class="panel-header">
                    <h2>${status}</h2>
                    <span class="count-pill">${leads.length}</span>
                </div>
                ${leads.map(lead => `
                    <article class="lead-card">
                        <strong>${lead.name}</strong>
                        <span class="status ${statusClass(lead.status)}">${lead.source}</span>
                        <p>${lead.service} · ${lead.phone}</p>
                        <p>${money(lead.value)} estimado</p>
                        <button class="secondary-action" data-cycle-lead="${lead.id}">Cambiar estado</button>
                        <button class="primary-action" data-convert-lead="${lead.id}">Convertir en cliente</button>
                    </article>
                `).join('')}
            </section>
        `;
    }).join('');
}

function renderJobs() {
    const filter = $('#jobStatusFilter')?.value || 'all';
    const jobs = state.jobs.filter(job => filter === 'all' || job.status === filter);

    $('#projectGrid').innerHTML = jobs.map((job, index) => `
        <article class="project-card">
            <div class="project-photo" style="--photo:${photoStyle(index)}"></div>
            <div class="project-body">
                <div class="panel-header">
                    <h2>${job.service}</h2>
                    <span class="status ${statusClass(job.status)}">${job.status}</span>
                </div>
                <p>${clientName(job.clientId)}</p>
                <p>${shortDate(job.startDate)} a ${shortDate(job.endDate)} · ${money(job.budget)}</p>
                <p>${job.notes}</p>
                <div class="photo-strip">
                    ${Array.from({ length: 5 }, (_, chip) => `<span class="photo-chip" style="--chip:${photoStyle(chip + index)}"></span>`).join('')}
                </div>
                <button class="secondary-action" data-upload-photo="${job.id}">Subir foto</button>
            </div>
        </article>
    `).join('');
}

function estimateValues() {
    const form = new FormData($('#estimateForm'));
    const labor = Number(form.get('labor')) || 0;
    const materials = Number(form.get('materials')) || 0;
    const marginRate = (Number(form.get('margin')) || 0) / 100;
    const taxRate = (Number(form.get('tax')) || 0) / 100;
    const deposit = Number(form.get('deposit')) || 0;
    const subtotal = labor + materials;
    const margin = subtotal * marginRate;
    const taxable = subtotal + margin;
    const tax = taxable * taxRate;
    const total = taxable + tax;
    const due = Math.max(total - deposit, 0);

    return {
        client: form.get('client'),
        service: form.get('service'),
        squareFeet: Number(form.get('squareFeet')) || 0,
        notes: form.get('notes'),
        labor,
        materials,
        margin,
        tax,
        deposit,
        total,
        due,
    };
}

function renderEstimates() {
    const serviceSelect = $('#estimateForm select[name="service"]');
    if (!serviceSelect.dataset.ready) {
        serviceSelect.innerHTML = services.map(service => `<option>${service}</option>`).join('');
        serviceSelect.dataset.ready = 'true';
    }

    currentEstimate = estimateValues();
    $('#estimatePreview').innerHTML = `
        <div class="panel-header">
            <h2>Presupuesto</h2>
            <button class="primary-action" data-action="print-estimate">Exportar PDF</button>
        </div>
        <p><strong>${state.company.name}</strong><br>${state.company.phone} · ${state.company.email}</p>
        <div class="estimate-total">
            <span>Total final</span>
            <strong>${money(currentEstimate.total)}</strong>
            <small>Balance despues del deposito: ${money(currentEstimate.due)}</small>
        </div>
        <div class="line-items">
            <div><span>Cliente</span><strong>${currentEstimate.client}</strong></div>
            <div><span>Servicio</span><strong>${currentEstimate.service}</strong></div>
            <div><span>Square feet</span><strong>${currentEstimate.squareFeet}</strong></div>
            <div><span>Mano de obra</span><strong>${money(currentEstimate.labor)}</strong></div>
            <div><span>Materiales</span><strong>${money(currentEstimate.materials)}</strong></div>
            <div><span>Margen</span><strong>${money(currentEstimate.margin)}</strong></div>
            <div><span>Tax</span><strong>${money(currentEstimate.tax)}</strong></div>
            <div><span>Deposito</span><strong>${money(currentEstimate.deposit)}</strong></div>
        </div>
        <p style="margin-top:14px">${currentEstimate.notes}</p>
    `;
}

function renderGallery() {
    $('#galleryGrid').innerHTML = services.map((service, index) => `
        <article class="gallery-card">
            <div class="gallery-photo">
                ${['Antes', 'Durante', 'Despues'].map((stage, offset) => `
                    <div class="gallery-stage" style="--stage:${photoStyle(index + offset)}">
                        <strong>${stage}</strong>
                    </div>
                `).join('')}
            </div>
            <div class="gallery-body">
                <h2>${service}</h2>
                <p>5 fotos de ejemplo por servicio para presentacion web.</p>
                <div class="photo-strip">
                    ${Array.from({ length: 5 }, (_, chip) => `<span class="photo-chip" title="${service} foto ${chip + 1}" style="--chip:${photoStyle(index + chip)}"></span>`).join('')}
                </div>
            </div>
        </article>
    `).join('');
}

function renderCalendar() {
    const view = state.calendarView;
    $$('.segmented button').forEach(button => button.classList.toggle('is-active', button.dataset.calendarView === view));

    if (view === 'day') {
        $('#calendarShell').innerHTML = state.appointments.map(calendarEvent).join('');
        return;
    }

    const days = view === 'week' ? 7 : 30;
    const start = new Date('2026-05-27T12:00:00');
    const cells = Array.from({ length: days }, (_, index) => {
        const date = new Date(start);
        date.setDate(start.getDate() + index);
        const value = date.toISOString().slice(0, 10);
        const events = state.appointments.filter(item => item.date === value);
        return `
            <div class="calendar-day">
                <strong>${shortDate(value)}</strong>
                ${events.map(calendarEvent).join('')}
            </div>
        `;
    });

    $('#calendarShell').innerHTML = `<div class="calendar-grid" style="--columns:${view === 'week' ? 7 : 5}">${cells.join('')}</div>`;
}

function calendarEvent(item) {
    return `
        <article class="calendar-event">
            <strong>${item.time} · ${item.type}</strong>
            <p>${clientName(item.clientId)}</p>
            <p>${item.notes}</p>
        </article>
    `;
}

function financeCards() {
    const income = state.jobs.reduce((sum, job) => sum + job.paid, 0);
    const expenses = state.expenses.reduce((sum, item) => sum + item.amount, 0);
    const projected = state.jobs.reduce((sum, job) => sum + job.budget, 0) - expenses;
    const paid = state.jobs.filter(job => job.paid >= job.budget).length;
    const unpaid = state.jobs.filter(job => job.paid < job.budget).length;

    return [
        ['Ingresos', money(income), 'Pagos recibidos'],
        ['Gastos', money(expenses), 'Materiales y labor'],
        ['Ganancia estimada', money(projected), 'Despues de gastos'],
        ['Trabajos pagados', paid, 'Balance en cero'],
        ['Pendientes de pago', unpaid, 'Requieren seguimiento'],
        ['Cuentas por cobrar', money(state.jobs.reduce((sum, job) => sum + Math.max(job.budget - job.paid, 0), 0)), 'Estimado'],
    ].map(([label, value, note]) => `
        <article class="finance-card">
            <p>${label}</p>
            <strong>${value}</strong>
            <span class="tag">${note}</span>
        </article>
    `);
}

function renderFinance() {
    $('#financeDashboard').innerHTML = financeCards().join('') + `
        <section class="panel" style="grid-column:1/-1">
            <div class="panel-header"><h2>Gastos recientes</h2></div>
            <div class="timeline-list">
                ${state.expenses.map(item => `<div class="finance-row"><strong>${item.label}</strong><p>${money(item.amount)}</p></div>`).join('')}
            </div>
        </section>
    `;
}

function renderSettings() {
    const form = $('#companyForm');
    Object.entries(state.company).forEach(([key, value]) => {
        if (form.elements[key] && form.elements[key].value !== value) {
            form.elements[key].value = value;
        }
    });

    $('#priceList').innerHTML = state.prices.map((item, index) => `
        <label class="price-row">
            <span>${item.service} · ${item.unit}</span>
            <input data-price-index="${index}" type="number" min="0" step="0.25" value="${item.price}">
        </label>
    `).join('');

    $('#userList').innerHTML = state.users.map(user => `
        <div class="user-row">
            <strong>${user.name}</strong>
            <p>${user.role}</p>
        </div>
    `).join('');

    $('#darkModeToggle').checked = state.theme === 'dark';
}

function renderForms() {
    const clientOptions = state.clients.length
        ? state.clients.map(client => `<option value="${client.id}">${client.name}</option>`).join('')
        : '<option value="">Primero crea un cliente</option>';
    const serviceOptions = services.map(service => `<option>${service}</option>`).join('');

    $('#jobForm select[name="client"]').innerHTML = clientOptions;
    $('#jobForm select[name="client"]').disabled = !state.clients.length;
    $('#jobForm select[name="service"]').innerHTML = serviceOptions;
    $('#appointmentForm select[name="client"]').innerHTML = clientOptions;
    $('#appointmentForm select[name="client"]').disabled = !state.clients.length;

    const today = new Date();
    const nextWeek = new Date(today);
    nextWeek.setDate(today.getDate() + 7);
    $('#jobForm input[name="startDate"]').value ||= today.toISOString().slice(0, 10);
    $('#jobForm input[name="endDate"]').value ||= nextWeek.toISOString().slice(0, 10);
    $('#appointmentForm input[name="date"]').value ||= today.toISOString().slice(0, 10);
    $('#appointmentForm input[name="time"]').value ||= '09:00';
}

function setView(view) {
    state.activeView = view;
    saveState();
    closeMobileMore();
    $$('.view').forEach(section => section.classList.toggle('is-active', section.id === `view-${view}`));
    $('#pageTitle').textContent = navItems.find(item => item[0] === view)?.[1] || 'Dashboard';
    renderNavigation();
    render();
}

function openMobileMore() {
    const menu = $('#mobileMore');
    if (!menu) return;

    menu.hidden = false;
    $('#mobileNav [data-action="toggle-mobile-more"]')?.setAttribute('aria-expanded', 'true');
}

function closeMobileMore() {
    const menu = $('#mobileMore');
    if (!menu) return;

    menu.hidden = true;
    $('#mobileNav [data-action="toggle-mobile-more"]')?.setAttribute('aria-expanded', 'false');
}

function render() {
    document.documentElement.dataset.theme = state.theme;
    renderNavigation();
    renderForms();
    renderDashboard();
    renderClients();
    renderLeads();
    renderJobs();
    renderEstimates();
    renderGallery();
    renderCalendar();
    renderFinance();
    renderSettings();
}

async function loadBackendData() {
    if (!getSession()) {
        showLogin();

        return;
    }

    try {
        const data = await getInitialData();
        state.clients = data.clients.map(normalizeClient);
        state.leads = data.leads.map(normalizeLead);
        state.jobs = data.jobs.map(normalizeJob);
        state.appointments = data.appointments.map(normalizeAppointment);
        state.expenses = data.expenses.map(normalizeExpense);
        state.estimates = data.estimates || [];
        state.photos = data.photos || [];
        state.selectedClientId = state.selectedClientId || state.clients[0]?.id || null;
        state.apiError = null;
    } catch (error) {
        state.apiError = error.message || 'No se pudo cargar EspoCRM.';
        $('#authMessage').textContent = state.apiError;
        $('#authMessage').classList.add('is-error');
        showLogin();
    }

    render();
}

function friendlyApiMessage(error) {
    let parsed = null;

    try {
        parsed = JSON.parse(error.message);
    } catch {
    }

    const data = parsed?.messageTranslation?.data;

    if (data?.field === 'phoneNumber' && data?.type === 'valid') {
        return 'El telefono debe tener 10 digitos de EE.UU. o incluir codigo internacional. Ejemplo: 7869180076 o +17869180076.';
    }

    if (data?.field === 'client' && data?.type === 'required') {
        return 'Selecciona un cliente antes de guardar.';
    }

    if (error.status === 401) {
        return 'La sesion de EspoCRM expiro o las credenciales no son correctas. Inicia sesion otra vez.';
    }

    if (error.status === 404) {
        return 'El endpoint no existe en EspoCRM. Ejecuta php clear_cache.php y php rebuild.php.';
    }

    return parsed?.message || error.message || 'Operacion no completada.';
}

function showApiError(error) {
    state.apiError = friendlyApiMessage(error);
    window.alert(state.apiError);
}

function showLogin() {
    const dialog = $('#loginModal');

    if (dialog && !dialog.open) {
        dialog.showModal();
    }
}

async function convertLead(id) {
    const lead = state.leads.find(item => item.id === id);
    if (!lead) return;

    try {
        const created = await createClient({
            name: lead.name,
            status: 'Prospecto',
            phoneNumber: phoneForEspo(lead.phone),
            source: lead.source,
            notes: `Convertido desde lead de ${lead.service}. Valor estimado: ${money(lead.value)}.`,
            contactHistory: `Lead convertido el ${new Date().toLocaleDateString('es-US')}`,
        });

        await deleteLead(id);

        const newClient = normalizeClient(created);
        state.clients.unshift(newClient);
        state.leads = state.leads.filter(item => item.id !== id);
        state.selectedClientId = newClient.id;
        setView('clients');
    } catch (error) {
        showApiError(error);
    }
}

async function cycleLead(id) {
    const sequence = ['Nuevo', 'Contactado', 'Estimado enviado', 'Aprobado', 'Perdido'];
    const lead = state.leads.find(item => item.id === id);
    if (!lead) return;

    const status = sequence[(sequence.indexOf(lead.status) + 1) % sequence.length];

    try {
        await updateLead(id, {status});
        lead.status = status;
        renderLeads();
        renderDashboard();
    } catch (error) {
        showApiError(error);
    }
}

async function submitClientForm(formElement) {
    if (!formReady(formElement)) return;

    const form = new FormData(formElement);
    const id = String(form.get('id') || '');
    const payload = clientPayloadFromForm(form);

    if (!payload.name) return;

    try {
        if (id) {
            const updated = await updateClient(id, payload);
            const index = state.clients.findIndex(item => item.id === id);

            if (index >= 0) {
                state.clients[index] = normalizeClient(updated);
                state.selectedClientId = id;
            }
        } else {
            const created = await createClient({
                ...payload,
                contactHistory: `Cliente creado el ${new Date().toLocaleDateString('es-US')}`,
            });
            const newClient = normalizeClient(created);
            state.clients.unshift(newClient);
            state.selectedClientId = newClient.id;
        }

        formElement.reset();
        closeDialog($('#clientModal'));
        setView('clients');
    } catch (error) {
        showApiError(error);
    }
}

async function submitClient(event) {
    event.preventDefault();
    await submitClientForm(event.currentTarget);
}

async function deleteClient(id) {
    const client = state.clients.find(item => item.id === id);
    if (!client) return;

    const confirmed = window.confirm(`Eliminar a ${client.name}? Los trabajos existentes quedaran sin cliente asignado.`);
    if (!confirmed) return;

    try {
        await deleteClientRecord(id);
        state.clients = state.clients.filter(item => item.id !== id);
        state.appointments = state.appointments.filter(item => item.clientId !== id);
        state.jobs = state.jobs.map(job => job.clientId === id ? { ...job, clientId: null } : job);
        state.selectedClientId = state.clients[0]?.id || null;
        render();
    } catch (error) {
        showApiError(error);
    }
}

async function submitJobForm(formElement) {
    if (!formReady(formElement)) return;

    const form = new FormData(formElement);
    const clientId = selectedClientId(form);

    if (!clientId) {
        showApiError(new Error(JSON.stringify({messageTranslation: {data: {field: 'client', type: 'required'}}})));

        return;
    }

    try {
        const created = await createJob({
            name: `${form.get('service')} - ${clientName(clientId)}`,
            clientId,
            service: form.get('service'),
            status: form.get('status'),
            startDate: form.get('startDate'),
            endDate: form.get('endDate'),
            budget: Number(form.get('budget')) || 0,
            paid: 0,
            notes: form.get('notes') || '',
        });

        state.jobs.unshift(normalizeJob(created));
        closeDialog($('#jobModal'));
        setView('jobs');
    } catch (error) {
        showApiError(error);
    }
}

async function submitJob(event) {
    event.preventDefault();
    await submitJobForm(event.currentTarget);
}

async function submitAppointmentForm(formElement) {
    if (!formReady(formElement)) return;

    const form = new FormData(formElement);
    const clientId = selectedClientId(form);

    if (!clientId) {
        showApiError(new Error(JSON.stringify({messageTranslation: {data: {field: 'client', type: 'required'}}})));

        return;
    }

    try {
        const created = await createAppointment({
            name: `${form.get('type')} - ${clientName(clientId)}`,
            clientId,
            type: form.get('type'),
            date: form.get('date'),
            time: form.get('time'),
            notes: form.get('notes') || '',
        });

        state.appointments.unshift(normalizeAppointment(created));
        closeDialog($('#appointmentModal'));
        setView('calendar');
    } catch (error) {
        showApiError(error);
    }
}

async function submitAppointment(event) {
    event.preventDefault();
    await submitAppointmentForm(event.currentTarget);
}

function openPhotoModal(jobId) {
    const form = $('#photoForm');
    form.reset();
    form.elements.jobId.value = jobId;
    $('#photoModal').showModal();
}

async function submitPhoto(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const files = [...event.currentTarget.elements.photos.files];

    if (!files.length) return;

    try {
        await Promise.all(files.map(file => uploadPhoto({
            jobId: form.get('jobId'),
            stage: form.get('stage'),
            file,
            notes: form.get('notes') || '',
        })));

        event.currentTarget.reset();
        closeDialog($('#photoModal'));
        await loadBackendData();
    } catch (error) {
        showApiError(error);
    }
}

function bindEvents() {
    document.addEventListener('click', event => {
        const nav = event.target.closest('[data-nav]');
        if (nav) setView(nav.dataset.nav);

        const client = event.target.closest('[data-select-client]');
        if (client) {
            state.selectedClientId = client.dataset.selectClient;
            saveState();
            renderClients();
        }

        const convert = event.target.closest('[data-convert-lead]');
        if (convert) convertLead(convert.dataset.convertLead);

        const cycle = event.target.closest('[data-cycle-lead]');
        if (cycle) cycleLead(cycle.dataset.cycleLead);

        const editButton = event.target.closest('[data-edit-client]');
        if (editButton) openClientModal(editButton.dataset.editClient);

        const deleteButton = event.target.closest('[data-delete-client]');
        if (deleteButton) deleteClient(deleteButton.dataset.deleteClient);

        const uploadButton = event.target.closest('[data-upload-photo]');
        if (uploadButton) openPhotoModal(uploadButton.dataset.uploadPhoto);

        const action = event.target.closest('[data-action]')?.dataset.action;
        if (action === 'open-client') openClientModal();
        if (action === 'open-job') $('#jobModal').showModal();
        if (action === 'open-appointment') $('#appointmentModal').showModal();
        if (action === 'close-modal') closeDialog(event.target.closest('dialog'));
        if (action === 'submit-client') submitClientForm($('#clientForm'));
        if (action === 'submit-job') submitJobForm($('#jobForm'));
        if (action === 'submit-appointment') submitAppointmentForm($('#appointmentForm'));
        if (action === 'open-estimate') setView('estimates');
        if (action === 'toggle-mobile-more') $('#mobileMore').hidden ? openMobileMore() : closeMobileMore();
        if (action === 'close-mobile-more') closeMobileMore();
        if (action === 'print-estimate') window.print();
        if (action === 'clear-estimate') {
            $('#estimateForm').reset();
            renderEstimates();
        }
        if (action === 'toggle-theme') {
            state.theme = state.theme === 'dark' ? 'light' : 'dark';
            saveState();
            render();
        }
        if (action === 'reload-data') loadBackendData();
    });

    $('#clientSearch').addEventListener('input', renderClients);
    $('#clientStatusFilter').addEventListener('change', renderClients);
    $('#jobStatusFilter').addEventListener('change', renderJobs);
    $('#estimateForm').addEventListener('input', renderEstimates);
    $('#clientForm').addEventListener('submit', submitClient);
    $('#jobForm').addEventListener('submit', submitJob);
    $('#appointmentForm').addEventListener('submit', submitAppointment);
    $('#photoForm').addEventListener('submit', submitPhoto);
    $('#loginForm').addEventListener('submit', async event => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);

        try {
            await login(form.get('username'), form.get('password'));
            $('#loginModal').close();
            $('#authMessage').classList.remove('is-error');
            $('#authMessage').textContent = 'Sesion iniciada.';
            await loadBackendData();
        } catch (error) {
            $('#authMessage').textContent = error.message || 'No se pudo iniciar sesion.';
            $('#authMessage').classList.add('is-error');
        }
    });

    $('#companyForm').addEventListener('input', event => {
        state.company[event.target.name] = event.target.value;
        saveState();
        renderDashboard();
    });

    $('#priceList').addEventListener('input', event => {
        const index = Number(event.target.dataset.priceIndex);
        if (Number.isInteger(index)) {
            state.prices[index].price = Number(event.target.value) || 0;
            saveState();
        }
    });

    $('#darkModeToggle').addEventListener('change', event => {
        state.theme = event.target.checked ? 'dark' : 'light';
        saveState();
        render();
    });

    $$('.segmented button').forEach(button => {
        button.addEventListener('click', () => {
            state.calendarView = button.dataset.calendarView;
            saveState();
            renderCalendar();
        });
    });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') closeMobileMore();
    });
}

bindEvents();
setView(state.activeView || 'dashboard');
loadBackendData();
