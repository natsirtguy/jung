// What every room of this Dream shares. Settled before the first room; import it rather than redefining it.
// Shared materials are in kit.js (`materials`), and recurring things in sky.js and armchair.js.
export const theme = {
  font: '"Cormorant Garamond",Georgia,serif', // loaded in index.html. Use it for lettering painted inside a room too.
  ink: '#f3e6cf',     // captions and buttons
  night: '#050709',   // behind everything
  exposure: .8,       // unless a room sets its own
  eye: 1.6,           // rough standing eye height in metres; the floor is y = 0
  // Captions: present tense, plain and slightly dreamlike, one or two short sentences. They describe; they never instruct.
};
