const API_BASE_URL = window.GAMA_API_BASE_URL || `${window.location.origin}/api/v1`;
const AUTH_STORAGE_KEY = 'gamaHomeSolutions:auth';

const entityMap = {
    clients: 'GamaClient',
    leads: 'GamaLead',
    jobs: 'GamaJob',
    estimates: 'GamaEstimate',
    appointments: 'GamaAppointment',
    expenses: 'GamaExpense',
    photos: 'GamaPhoto',
};

let auth = loadAuth();

function loadAuth() {
    try {
        return JSON.parse(sessionStorage.getItem(AUTH_STORAGE_KEY));
    } catch {
        return null;
    }
}

function saveAuth(value) {
    auth = value;

    if (!value) {
        sessionStorage.removeItem(AUTH_STORAGE_KEY);

        return;
    }

    sessionStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(value));
}

function authHeaders(extra = {}) {
    const headers = {...extra};

    if (auth?.authString) {
        headers.Authorization = `Basic ${auth.authString}`;
        headers['Espo-Authorization'] = auth.authString;
        headers['Espo-Authorization-By-Token'] = auth.byToken ? 'true' : 'false';
    }

    return headers;
}

function encodeCredentials(username, password) {
    return btoa(`${username}:${password}`);
}

async function request(path, options = {}) {
    const response = await fetch(`${API_BASE_URL}${path}`, {
        ...options,
        headers: authHeaders({
            Accept: 'application/json',
            ...(options.body instanceof FormData ? {} : {'Content-Type': 'application/json'}),
            ...(options.headers || {}),
        }),
    });

    if (!response.ok) {
        const message = await response.text();
        const error = new Error(message || `API request failed: ${response.status}`);
        error.status = response.status;
        throw error;
    }

    if (response.status === 204) {
        return null;
    }

    return response.json();
}

function normalizeList(payload) {
    return Array.isArray(payload) ? payload : payload?.list || [];
}

function list(entity, params = {}) {
    const query = new URLSearchParams(params).toString();
    const suffix = query ? `?${query}` : '';

    return request(`/${entity}${suffix}`).then(normalizeList);
}

function create(entity, data) {
    return request(`/${entity}`, {
        method: 'POST',
        body: JSON.stringify(data),
    });
}

function update(entity, id, data) {
    return request(`/${entity}/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
    });
}

function remove(entity, id) {
    return request(`/${entity}/${id}`, {
        method: 'DELETE',
    });
}

export async function login(username, password) {
    const authString = encodeCredentials(username, password);
    const response = await fetch(`${API_BASE_URL}/App/user`, {
        method: 'GET',
        headers: {
            Accept: 'application/json',
            Authorization: `Basic ${authString}`,
            'Espo-Authorization': authString,
            'Espo-Authorization-By-Token': 'false',
            'Espo-Authorization-Create-Token-Secret': 'true',
        },
    });

    if (!response.ok) {
        throw new Error('No se pudo iniciar sesion con EspoCRM.');
    }

    const data = await response.json();
    saveAuth({authString, byToken: false, user: data.user || null, acl: data.acl || null});

    return data;
}

export function logout() {
    saveAuth(null);
}

export function getSession() {
    return auth;
}

export function getRole() {
    const role = auth?.user?.type || auth?.user?.role || 'Client';

    if (role === 'admin' || role === 'Admin') return 'Admin';
    if (role === 'regular' || role === 'Worker') return 'Worker';

    return role;
}

export function can(action) {
    const role = getRole();

    if (role === 'Admin') return true;

    const workerActions = ['readJob', 'updateJob', 'uploadPhoto', 'readClient', 'readAppointment'];
    const clientActions = ['readEstimate', 'readJob', 'readPhoto'];

    if (role === 'Worker') return workerActions.includes(action);
    if (role === 'Client') return clientActions.includes(action);

    return false;
}

export const getClients = () => list(entityMap.clients);
export const createClient = data => create(entityMap.clients, data);
export const updateClient = (id, data) => update(entityMap.clients, id, data);
export const deleteClient = id => remove(entityMap.clients, id);

export const getLeads = () => list(entityMap.leads);
export const createLead = data => create(entityMap.leads, data);
export const updateLead = (id, data) => update(entityMap.leads, id, data);
export const deleteLead = id => remove(entityMap.leads, id);

export const getJobs = () => list(entityMap.jobs);
export const createJob = data => create(entityMap.jobs, data);
export const updateJob = (id, data) => update(entityMap.jobs, id, data);
export const deleteJob = id => remove(entityMap.jobs, id);

export const getEstimates = () => list(entityMap.estimates);
export const createEstimate = data => create(entityMap.estimates, data);
export const updateEstimate = (id, data) => update(entityMap.estimates, id, data);
export const deleteEstimate = id => remove(entityMap.estimates, id);

export const getAppointments = () => list(entityMap.appointments);
export const createAppointment = data => create(entityMap.appointments, data);
export const updateAppointment = (id, data) => update(entityMap.appointments, id, data);
export const deleteAppointment = id => remove(entityMap.appointments, id);

export const getExpenses = () => list(entityMap.expenses);
export const createExpense = data => create(entityMap.expenses, data);

async function imageToThumbnail(file) {
    const image = await createImageBitmap(file);
    const maxSize = 360;
    const scale = Math.min(maxSize / image.width, maxSize / image.height, 1);
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(image.width * scale);
    canvas.height = Math.round(image.height * scale);

    const context = canvas.getContext('2d');
    context.drawImage(image, 0, 0, canvas.width, canvas.height);

    return new Promise(resolve => {
        canvas.toBlob(blob => {
            resolve(new File([blob], `thumb-${file.name}`, {type: 'image/jpeg'}));
        }, 'image/jpeg', 0.78);
    });
}

async function uploadAttachment(file, field) {
    const attachment = new FormData();
    attachment.append('file', file);
    attachment.append('field', field);
    attachment.append('role', 'Attachment');

    return request('/Attachment', {
        method: 'POST',
        body: attachment,
        headers: {},
    });
}

export async function uploadPhoto({jobId, stage, file, notes = ''}) {
    const [uploaded, thumbnail] = await Promise.all([
        uploadAttachment(file, 'image'),
        imageToThumbnail(file).then(thumbnailFile => uploadAttachment(thumbnailFile, 'thumbnail')),
    ]);

    return create(entityMap.photos, {
        name: file.name,
        stage,
        notes,
        jobId,
        imageId: uploaded.id,
        thumbnailId: thumbnail.id,
    });
}

export async function getInitialData() {
    const [clients, leads, jobs, estimates, appointments, expenses, photos] = await Promise.all([
        getClients(),
        getLeads(),
        getJobs(),
        getEstimates(),
        getAppointments(),
        getExpenses(),
        list(entityMap.photos),
    ]);

    return {clients, leads, jobs, estimates, appointments, expenses, photos};
}
