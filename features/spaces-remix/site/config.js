/* The few things you might change. Nothing here is secret.
   card   the picture on the sign-up card: 'coin' turns as you scroll, 'cat' is the first version
   coin   coins a creator earns for each person who remixes their Space
   send   a function that gets each event of the home test. Without it, events stay in the visitor's browser.
          e => navigator.sendBeacon('/api/events', JSON.stringify(e)) */
window.SLOOSH_CONFIG = {
  card: 'coin',
  coin: 1
};
