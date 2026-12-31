import APP_NAME from '../../constants/app_name';
import PUBLISHER from '../../constants/publisher';

interface PrivacySection {
  title: string;
  text?: string;
  points?: string[];
}

/** The day the text below last changed. Change it together with the text. */
export const PRIVACY_UPDATED = '31 December 2026';

/** The privacy policy. It describes what the app and its server really do, so update it when either starts keeping or sharing something new. */
export const PRIVACY_SECTIONS: PrivacySection[] = [
  {
    title: 'Who we are',
    text: `${APP_NAME} is made by ${PUBLISHER.name}. It helps shops keep their bills, stock, purchases, cash book and khata. This policy covers the ${APP_NAME} website and Windows app.`,
  },
  {
    title: 'What we keep',
    points: [
      'Your account: name, email and password. If you sign in with Google, we get your name, email and profile picture from Google.',
      'Your sign-ins: the device, browser and internet (IP) address used, so you can see and end them in My account.',
      'Your store: its name, logo, address, phone, staff and their roles, products, bills, purchases, suppliers, cash book and settings.',
      'Your customers: the name, phone, address, notes, bills and khata that your store saves about them.',
      'Activity: who changed what in the store, and when.',
      'WhatsApp messages, only if your store connects its WhatsApp Business number.',
      'Phone contacts, only the ones you pick yourself when importing customers.',
    ],
  },
  {
    title: 'How we use it',
    text: 'To run the app: to sign you in, save and show your store’s records, print and share bills, send account emails and alerts you turn on, fix problems and stop misuse. We do not sell your information, show ads or use tracking for ads.',
  },
  {
    title: 'Your customers’ details',
    text: 'Your store decides what to save about its customers and suppliers. We keep those details for the store. If you are a customer of a store and want your details seen, corrected or removed, please ask that store first.',
  },
  {
    title: 'Who can see it',
    points: [
      'People in your store, as far as their role allows.',
      'Companies that help us run the app: hosting, photo storage and email. They may use it only to provide that service.',
      'Google, if you use Google sign-in. The sign-in page may load Google’s sign-in button.',
      'Meta, if you connect WhatsApp or send a bill or message through it.',
      'Your browser’s notification service, if you turn on alerts.',
      'Anyone with a bill’s QR code can see the store’s name and that bill’s items, total and whether it is paid. It does not show the customer’s name or phone.',
      'Authorities, when the law requires it.',
    ],
  },
  {
    title: 'On your device',
    text: 'We use a cookie to keep you signed in. The app also saves settings, unfinished bills and a copy of recent store data in your browser so it can work without internet. Signing out removes that copy and the unfinished bills. Bills still waiting to be sent stay on the device until they are sent.',
  },
  {
    title: 'How long we keep it',
    text: 'We keep your account and your store’s records while you use the app. When you delete your account, your profile and sign-ins are removed. The store’s bills, khata and activity stay, because they are the store’s records, and they may still show your name or email.',
  },
  {
    title: 'Your choices',
    points: [
      'Change your name or password, or end a sign-in, in Settings, My account.',
      'Delete your account in Settings, My account. The owner first hands the store to someone else.',
      `To delete a whole store, or to ask for a copy or correction of your information, email ${PUBLISHER.email} from your account’s address.`,
    ],
  },
  {
    title: 'Keeping it safe',
    text: 'Passwords and PINs are stored scrambled, so nobody can read them. Each store’s records are kept apart from other stores. No system is perfectly safe, so use a strong password and do not share it.',
  },
  {
    title: 'Children',
    text: `${APP_NAME} is for businesses. It is not meant for children under 13, and we do not knowingly keep their information.`,
  },
  {
    title: 'Changes',
    text: 'If this policy changes, we will update this page and the date at the top.',
  },
];
