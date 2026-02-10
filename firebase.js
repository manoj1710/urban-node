const admin = require('firebase-admin');
const serviceAccount = require('./serviceAccountKey.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: "https://urbanflux-ai-default-rtdb.firebaseio.com"
});

const db = admin.firestore();
const rtdb = admin.database();

console.log("🔥 Firebase initialized successfully.");

module.exports = { db, rtdb };
