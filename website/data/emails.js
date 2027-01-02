/* What kind of email is this? The server should check a full, fresh list, and let private relays through. */
const THROWN = /@(.+\.)?(maildrop|mailinator|guerrillamail|guerrillamailblock|sharklasers|grr|yopmail|10minutemail|10minemail|20minutemail|temp-mail|tempmail|tempmailo|tempr|tmpmail|throwawaymail|trashmail|trash-mail|getnada|nada|dispostable|fakeinbox|mohmal|emailondeck|mailnesia|moakt|mintemail|discard|burnermail|mailcatch|spamgourmet|minutebox|inboxkitten)\.[a-z.]+$/i;
const HOME = /@(gmail|googlemail|yahoo|ymail|hotmail|outlook|live|msn|icloud|me|mac|aol|proton|protonmail|pm|gmx|mail|zoho|yandex|qq|163|126)\./i;
export const isEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
export const isThrown = v => THROWN.test(v);
export const isWork = v => isEmail(v) && !HOME.test(v) && !THROWN.test(v);
