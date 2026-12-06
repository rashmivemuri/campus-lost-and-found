export async function api(path, options = {}) {
    const { body, headers = {}, ...rest } = options;
    const isForm = body instanceof FormData;

    const response = await fetch(`/api${path}`, {
        credentials: 'include',
        ...rest,
        headers: isForm ? headers : { 'Content-Type': 'application/json', ...headers },
        body: body === undefined ? undefined : isForm ? body : JSON.stringify(body)
    });

    let data;
    try {
        data = await response.json();
    } catch (error) {
        throw new Error('The server returned an unexpected response.');
    }

    if (!response.ok) throw new Error(data.message || 'Request failed. Please try again.');
    return data;
}

export const query = () => new URLSearchParams(window.location.search);
