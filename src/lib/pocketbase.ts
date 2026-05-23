import PocketBase from 'pocketbase';

// Use the URL provided by the user
const pb = new PocketBase('https://mlluizdevtech.qzz.io');

// Automatically handle token refresh or other global PB settings here if needed
pb.autoCancellation(false);

export default pb;
