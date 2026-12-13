import {useState} from 'react';
import type {FormEvent} from 'react';
import {useLocation} from 'react-router';
import {useSessionStore} from '~/stores/sessionStore';
import {login} from '~/tasks/session/login';
import {getRedirectTo} from './utils/getRedirectTo';

export function useLoginPage() {
    const {state} = useLocation();
    const redirectTo = getRedirectTo(state?.returnTo);

    const isLoggedIn = useSessionStore((state) => state.session !== null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const email = new FormData(event.currentTarget).get('email');

        if (isSubmitting || typeof email !== 'string') {
            return;
        }

        setIsSubmitting(true);
        setError('');

        try {
            await login(email);
        } catch {
            setError('Could not log in. Check your email and try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return {isLoggedIn, redirectTo, isSubmitting, error, handleSubmit};
}
