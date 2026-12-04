import { registerSchipBurgerMenu } from './base-schip-menu.js';
import { prepareDemonConditionRemovals, formatDemonConditionRemovalsHtml, applyDemonConditionRemovals } from '../fate-effects.js';

registerSchipBurgerMenu({
    hookKey: 'dsa5-gods.asfaloth-schip',
    key: 'Asfaloth',
    abilityNameKey: 'GodsMenu.ArchdemonSchip.Asfaloth.Name',
    labelKey: 'GodsMenu.AsfalothSchipName',
    alreadyActiveKey: 'GodsMenu.AsfalothSchipAlreadyActive',
    matches: ({ testData }) => testData?.source?.type === 'regenerate',
    isApplied: (rule, { dialog }) => rule.hasModifierApplied(dialog, _loc('GodsMenu.AsfalothSchipNameLeP')),
    beforeTrigger: (_rule, { actor }) => prepareDemonConditionRemovals(actor, 'Asfaloth'),
    getRollDetails: ({ actor }, prepared) => {
        const removedHtml = formatDemonConditionRemovalsHtml(actor, prepared?.conditionsToRemove, prepared?.manualReductions);
        return `<p>${_loc('GodsMenu.AsfalothSchipNameLeP')}</p>${removedHtml}`;
    },
    onExecuted: async (_rule, { actor }, prepared) => {
        if (!prepared) return;
        await applyDemonConditionRemovals(actor, prepared.conditionsToRemove, prepared.manualReductions);
    },
    apply: (rule, { dialog }) => {
        rule.upsertModifier(dialog, {
            name: _loc('GodsMenu.AsfalothSchipNameLeP'),
            value: '3d6',
            type: 'LeP',
            selected: true,
            source: _loc('GodsMenu.AsfalothSchipSource'),
        });
    },
});
