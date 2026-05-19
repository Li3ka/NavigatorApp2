import { useEffect, useState } from 'react';

function useCsrfToken() {
    const [csrfToken, setCsrfToken] = useState(null);

    useEffect(() => {
        // Функция для получения токена из куки
        const getCsrfToken = () => {
            const cookies = document.cookie.split(';');
            for (let cookie of cookies) {
                const [name, value] = cookie.trim().split('=');
                if (name === 'csrftoken') {
                    return value;
                }
            }
            return null;
        };

        setCsrfToken(getCsrfToken());
    }, []);

    return csrfToken;
}

export default useCsrfToken;