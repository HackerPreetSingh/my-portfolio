// Copy to environment.ts (dev) and environment.prod.ts (production: true).
// Both real files are git-ignored. Values come from Firebase console → Project settings → Your apps.
export const environment = {
  production: false,
  // Free email notifications for the contact form: get a key at https://web3forms.com
  // (leave empty to only store messages in Firestore → messages).
  web3formsAccessKey: '',
  firebase: {
    apiKey: '<firebase web api key>',
    authDomain: '<project-id>.firebaseapp.com',
    projectId: '<project-id>',
    storageBucket: '<project-id>.firebasestorage.app',
    messagingSenderId: '<sender id>',
    appId: '<app id>'
  }
};
