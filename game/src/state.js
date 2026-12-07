// The keeper's night, as one small state object. Every rule in the game
// reads and writes this object and nothing else, so a screenshot preset
// (?shot=...) is just a state with a few flags already set.

export function createState() {
  return {
    // Story flags. Mira remembers what you did: the dialogue changes
    // with them, and the door will not open in the dark.
    lanternLit: false,
    radioHeard: false,
    doorUnlocked: false,
    doorOpen: false,
    won: false,
    // Which inventory item is in hand, or null.
    selectedItem: null,
    // Which hotspot the mouse is over, or the keyboard focus sits on.
    hovered: null,
    focused: 0,
    // What Mira is saying right now.
    dialogue: {
      speaker: 'Mira',
      text: 'The storm took the light. If the lamp stays dark tonight, no ship finds the shore.',
    },
  };
}

// Screenshot presets: the same states a player reaches by playing,
// set directly so a headless browser can photograph each beat.
export function applyShot(state, shot) {
  if (shot === 'radio') {
    state.radioHeard = true;
    state.dialogue = {
      speaker: 'Radio',
      text: '…storm… keep the light… the key is already in your pocket, Mira…',
    };
  } else if (shot === 'lantern') {
    state.radioHeard = true;
    state.lanternLit = true;
    state.dialogue = {
      speaker: 'Mira',
      text: 'The flame catches. Look — the light is climbing the glass again.',
    };
  } else if (shot === 'dawn') {
    state.radioHeard = true;
    state.lanternLit = true;
    state.doorUnlocked = true;
    state.doorOpen = true;
    state.won = true;
    state.dialogue = {
      speaker: 'Mira',
      text: 'The light is back. The ships will find their way home.',
    };
  }
  return state;
}
