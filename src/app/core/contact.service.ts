import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { createDocument } from './firestore-rest';

export interface ContactMessage {
  name: string;
  email: string;
  message: string;
}

export interface SendResult {
  /** Saved in Firestore → messages (free, read it in the Firebase console). */
  stored: boolean;
  /** Email notification sent through Web3Forms (free, 250/month). */
  emailed: boolean;
}

/**
 * Free contact pipeline, two independent channels:
 *  1. Firestore `messages` collection: always on, never lost, free on the Spark plan.
 *  2. Web3Forms email notification: only when `web3formsAccessKey` is set.
 * The send counts as successful if either channel accepts the message.
 */
@Injectable({ providedIn: 'root' })
export class ContactService {

  async send(msg: ContactMessage): Promise<SendResult> {
    const clean: ContactMessage = {
      name: msg.name.trim(),
      email: msg.email.trim(),
      message: msg.message.trim()
    };

    const [stored, emailed] = await Promise.allSettled([
      createDocument('messages', { ...clean, sentAt: new Date(), page: location.href.slice(0, 200) }),
      this.notifyByEmail(clean)
    ]);

    const result: SendResult = {
      stored: stored.status === 'fulfilled',
      emailed: emailed.status === 'fulfilled' && emailed.value
    };
    if (!result.stored && !result.emailed) {
      throw new Error('Message could not be delivered');
    }
    return result;
  }

  private async notifyByEmail(msg: ContactMessage): Promise<boolean> {
    const accessKey = environment.web3formsAccessKey;
    if (!accessKey) return false;

    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: accessKey,
        subject: `Portfolio message from ${msg.name}`,
        from_name: 'Portfolio contact form',
        replyto: msg.email,
        ...msg
      })
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok || body.success === false) throw new Error(body.message ?? `Web3Forms HTTP ${res.status}`);
    return true;
  }
}
