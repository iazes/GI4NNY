// Everything the assistant needs to understand and write, in one chunk loaded on first use
// (DECISIONS D40): the bot is the largest piece of code and is not needed for the first screen.
export { apply } from './actions';
export { respond, savedText } from './bot';
export { makeContext } from './context';
