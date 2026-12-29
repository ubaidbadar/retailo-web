/** What the server says before anyone signs in (`GET /public/store`). */
export default interface StoreState {
  /** False until the owner has set the store up. */
  ready: boolean;
  name?: string;
  logo?: string;
}
