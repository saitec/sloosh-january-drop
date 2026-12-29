/* Credits, teams, help. Prices are never typed here: they come from data/plans.js. */
import { PLANS } from '../../../data/plans.js';
const sale = PLANS.plans, r = PLANS.rate;
export default {
  'plans-and-credits': [
    ['p', 'Everything costs credits, and the price is on the button before you press it.'],
    ['h', 'Guess yours'], ['d', 'cost'],
    ['h', 'What you get'], ['t', ['Plan', 'Credits a month', 'Seats'], sale.map(p => [p.name, p.credits.toLocaleString('en-US') + (p.seats > 1 ? ' each' : ''), p.seats > 1 ? `Up to ${p.seats}` : '1'])],
    ['go', 'eye', 'See the prices', '#pricing'],
    ['h', 'Which go first'], ['p', 'Free ones, then the plan’s, then any you topped up.'],
    ['h', 'When they run out'], ['l', [['Plan credits', 'Refill every month. What’s left goes, unless your Pro or Max plan rolls it over.'], ['Top ups', 'Last 12 months. Without a plan they wait for you.'], ['Free ones', 'Go on the date in Usage. We warn you three days before.']]],
    ['h', 'If it fails'], ['p', 'The credits come back by themselves.'],
    ['h', 'Doing lots at once'], ['t', ['', 'Creator', 'Pro', 'Max'], [['Running together', '3', '6', '12'], ['In one batch', 'None', '50', '200']]],
    ['h', 'Who can pay'], ['p', 'Owners and admins. Everyone else can see the number.']],
  workspace: [
    ['p', 'One place for your people, your credits and what you make.'],
    ['h', 'Who can do what'], ['t', ['', 'Make things', 'Pay', 'Invite'], [['Member', 'Yes', 'No', 'No'], ['Admin', 'Yes', 'Yes', 'Yes'], ['Owner', 'Yes', 'Yes', 'Yes']]],
    ['p', 'The owner is whoever started it. Nobody can change that role.'],
    ['h', 'Bring someone in'], ['s', ['Get Pro or Max. Teams start there.', 'Open [Team in settings](#settings/team).', 'Add their email.', 'Pick Member or Admin.']],
    ['p', 'Everyone takes a paid seat, you too. No seat left? Add one first.'],
    ['h', 'More than one team'], ['p', 'Say yes to an invite and you’re in both. Switch from your face, top right.']],
  /* the Help page is drawn by ../support.js from these */
  support: [
    ['l', [
      ['It failed', 'Press **Retry** on it. Your credits are already back.'],
      ['The button is grey', 'Read the line under it. An empty field, an upload still going, or too many words.'],
      ['I’m out of credits', 'Owners and admins can [top up or change plan](#pricing). Members can ask one.'],
      ['It doesn’t look like my product', 'Add a photo of it. Then say what must stay: colour, logo, shape. [How references work](#docs/references).'],
      ['Where did it go?', 'Everything is in [your library](#library). Space runs are in [Runs](#runs).'],
      ['I can’t get 4K', 'Not every model does. [Find one that does](#docs/models).'],
      ['The film is too short', 'Each model has its own limit. [Pick a longer one](#docs/models), or join clips.'],
      ['I can’t edit my own photo', 'Those tools only work on pictures made here. Add yours as a reference and describe the change.'],
      ['It won’t take more pictures', 'Every model has a limit, from 5 to 30. Some take start and end pictures instead.'],
      ['I can’t invite anyone', 'Teams need Pro or Max, and a free seat. [Check your team](#settings/team).'],
      ['Change my card, get an invoice', 'Owners and admins: open [Billing](#settings/billing).'],
      ['My agent won’t spend', 'Its daily limit is 0 or used up, or it never got permission. [Three checks](#docs/mcp?h=if-it-won-t-spend).']]]]
};
