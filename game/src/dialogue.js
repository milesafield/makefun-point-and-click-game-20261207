// Everything Mira (and the radio) ever says. The lines are chosen from
// the state, so the keeper remembers what you already did: the same
// hotspot answers differently once the lantern is lit or the radio heard.

export function lineFor(hotspotId, state) {
  if (hotspotId === 'lantern') {
    if (state.lanternLit) {
      return {
        speaker: 'Mira',
        text: 'There it burns. Sixty years this lamp has kept the ships off the rocks.',
      };
    }
    return {
      speaker: 'Mira',
      text: 'The lamp is cold and dark. I need a flame — and the dark beyond that door can wait.',
    };
  }
  if (hotspotId === 'radio') {
    if (state.radioHeard) {
      return {
        speaker: 'Radio',
        text: '…all ships… hold your course… the light will return…',
      };
    }
    return {
      speaker: 'Radio',
      text: '…storm… keep the light… the key is already in your pocket, Mira…',
    };
  }
  // The door.
  if (state.doorOpen) {
    return {
      speaker: 'Mira',
      text: 'Dawn over a calm sea. We made it through the night.',
    };
  }
  if (state.doorUnlocked) {
    return {
      speaker: 'Mira',
      text: 'The door stands open to the dark hall. Not yet — the lamp comes first.',
    };
  }
  return {
    speaker: 'Mira',
    text: 'Locked tight. The key is in my pocket, but the hall beyond is pitch dark.',
  };
}

export function lineForItemOn(itemId, hotspotId, state) {
  if (hotspotId === 'lantern' && itemId === 'matches') {
    if (state.lanternLit) {
      return { speaker: 'Mira', text: 'It already burns, bright and steady.' };
    }
    return { speaker: 'Mira', text: 'The match flares — and the wick takes it. Light!' };
  }
  if (hotspotId === 'lantern' && itemId === 'key') {
    return { speaker: 'Mira', text: 'A key will not light a lamp. I need a flame.' };
  }
  if (hotspotId === 'door' && itemId === 'key') {
    if (!state.lanternLit) {
      return { speaker: 'Mira', text: 'The key turns… but the hall beyond is pitch dark. Light the lantern first.' };
    }
    return { speaker: 'Mira', text: 'The lock gives. The door swings open — and morning walks in.' };
  }
  if (hotspotId === 'door' && itemId === 'matches') {
    return { speaker: 'Mira', text: 'A lit match will not open a locked door.' };
  }
  if (hotspotId === 'radio') {
    return { speaker: 'Mira', text: 'The radio wants no key and no flame. It only wants to be heard.' };
  }
  return { speaker: 'Mira', text: 'Nothing happens.' };
}
