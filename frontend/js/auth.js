function isLoggedIn() {
    return localStorage.getItem('user') !== null;
}

function getUser() {
    const str = localStorage.getItem('user');
    if (!str) return null;
    try {
        return JSON.parse(str);
    } catch (e) {
        return null;
    }
}

function logout() {
    fetch('http://localhost:3000/api/auth/logout', {
        method: 'POST',
        credentials: 'include'
    }).catch(function() {});

    localStorage.removeItem('user');
    window.location.href = 'index.html';
}
