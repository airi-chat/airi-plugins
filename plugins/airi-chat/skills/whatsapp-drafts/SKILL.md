---
name: whatsapp-drafts
description: Prepare WhatsApp drafts in Airi.chat for a person to review and send - message templates, follow-up scenarios that message customers who stop replying, and bulk campaigns to past recipients or a saved audience. Use when someone wants to write a WhatsApp template, set up automatic follow-ups, or get a campaign ready in Airi.
---

# WhatsApp drafts in Airi

Every draft tool saves an unsent draft and returns `panel_url`. A person in
the workspace opens it, checks it and submits, turns on or sends it in Airi.

- Never say a template was submitted or approved, a scenario is running, or a
  campaign was sent. Say the draft is saved and give `panel_url`.
- Template and campaign draft links open only for the person who connected
  the app. A scenario draft shows up, turned off, in the workspace's scenario
  list.
- Write in the language the customers write in. Check existing templates with
  `list_whatsapp_templates` for the workspace's languages and tone.

## Templates: `create_whatsapp_template_draft`

1. Call `list_whatsapp_templates` first so the new name is unique and the
   language code matches the workspace's other templates (`ru`, `kk`,
   `en_US`...).
2. Choose the category honestly. `UTILITY` is only for updates about
   something the customer already started (an order, a booking, a payment).
   Anything that promotes, invites or offers is `MARKETING`; Meta reclassifies
   or rejects mislabelled templates.
3. Name: lowercase letters, digits and underscores, e.g. `order_ready_ru`.
4. Variables: all numbered (`{{1}}`, `{{2}}`) or all named
   (`{{first_name}}`), never mixed. Don't start or end the body with a
   variable, and don't put two variables side by side.
5. Keep the body short and specific. Buttons: quick replies, an https link,
   or a phone number in international format (`+77011234567`).

## Follow-up scenarios: `create_scenario_draft`

- Trigger: any message, a keyword the message contains, or a click on a
  Click-to-WhatsApp ad. `only_new_customers` limits it to first-time writers.
- The first message goes out at once. Every later one needs
  `wait_minutes_without_reply`: it is sent only if the customer stayed silent
  that long.
- WhatsApp delivers ordinary messages only within 24 hours of the customer's
  last message, so keep the total wait across all steps under 24 hours.
- Set `hand_off_on_reply_note` when a person should take over as soon as the
  customer answers.
- The draft starts inactive. Someone turns it on in Airi's scenario builder.

## Campaign drafts: `create_campaign_draft`

1. Campaigns use an APPROVED template only. Find one with
   `list_whatsapp_templates` and pass its exact name and language.
2. Find the audience with `list_campaign_audiences`: recipients of past
   campaigns (optionally only those who replied, or by delivery result) or a
   saved audience. If the person hasn't said who, use `choose_in_airi`.
3. Write `audience_summary` in plain words, e.g. "Everyone who read the
   November promo but didn't reply".
4. The person checks recipients and template variables on Airi's campaign
   page and sends from there, with every usual check.

## When Airi refuses

A refusal says why, for example the plan has no room for another scenario or
the template isn't approved. Pass the reason on in plain words and say
what the person can do in Airi. Don't retry the same call unchanged.
