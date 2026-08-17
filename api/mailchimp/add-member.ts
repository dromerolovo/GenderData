import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createHash } from 'node:crypto';
import mailchimp from '@mailchimp/mailchimp_marketing';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SIGNUP_TAG = 'website-newsletter';

mailchimp.setConfig({
  apiKey: process.env['MAILCHIMP_API_KEY'],
  server: process.env['MAILCHIMP_SERVER_PREFIX'],
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const email = req.body?.email;
  if (typeof email !== 'string' || !EMAIL_RE.test(email)) {
    return res.status(400).json({ error: 'A valid email is required' });
  }

  const listId = process.env['MAILCHIMP_LIST_ID'];
  if (!process.env['MAILCHIMP_API_KEY'] || !process.env['MAILCHIMP_SERVER_PREFIX'] || !listId) {
    console.error('Mailchimp environment variables are not configured');
    return res.status(500).json({ error: 'Newsletter service is not configured' });
  }

  const subscriberHash = createHash('md5').update(email.toLowerCase()).digest('hex');

  try {
    const response = await mailchimp.lists.setListMember(listId, subscriberHash, {
      email_address: email,
      status_if_new: 'subscribed',
    });

    try {
      await mailchimp.lists.updateListMemberTags(listId, subscriberHash, {
        tags: [{ name: SIGNUP_TAG, status: 'active' }],
      });
    } catch (tagErr) {
      console.error('Mailchimp updateListMemberTags failed', tagErr);
    }

    return res.status(200).json(response);
  } catch (err: any) {
    console.error('Mailchimp setListMember failed', err?.response?.body ?? err);
    return res.status(err?.status ?? 500).json({ error: 'Failed to subscribe' });
  }
}
