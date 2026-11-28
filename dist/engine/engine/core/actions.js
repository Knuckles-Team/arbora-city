/** Apply one action through the seam. `confirm` is handled by the runtime, not the seam. */
export function applyAction(actions, action) {
    switch (action.type) {
        case 'dispatch':
            return actions.dispatch();
        case 'onboard':
            return actions.onboard(action.connectorId);
        case 'focus':
            return actions.focus(action.x, action.z);
        case 'overview':
            return actions.overview();
        case 'setSelected':
            return actions.setSelected(action.hit);
        case 'speed':
            return actions.speed(action.value);
        case 'setActivity':
            return actions.setActivity(action.mode);
        case 'setView':
            return actions.setView(action.view);
        case 'scrub':
            return actions.scrub(action.offsetS);
        case 'setAudio':
            return actions.setAudio(action.on);
        case 'enterBuilding':
            return actions.enterBuilding(action.buildingId);
        case 'exitInterior':
            return actions.exitInterior();
        case 'startTour':
            return actions.startTour();
        case 'layoutEdit':
            void actions.layoutEdit(action.edit);
            return;
        case 'toggleFirstPerson':
            return actions.toggleFirstPerson();
        case 'openDialogue':
            return actions.openDialogue(action.npcId);
        case 'sendDialogue':
            return actions.sendDialogue(action.npcId, action.message);
        case 'closeDialogue':
            return actions.closeDialogue();
    }
}
//# sourceMappingURL=actions.js.map