import { Resend } from 'resend';
import { Env } from '@/libs/Env';

export const resend = Env.RESEND_API_KEY ? new Resend(Env.RESEND_API_KEY) : null;
