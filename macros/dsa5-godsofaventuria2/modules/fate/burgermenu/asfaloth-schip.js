import { registerSchipBurgerMenu } from './base-schip-menu.js';
import { prepareDemonConditionRemovals, applyDemonConditionRemovals } from '../fate-effects.js';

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
        const lines = [`<p>${_loc('GodsMenu.AsfalothSchipNameLeP')}</p>`];
        const removed = Object.entries(prepared?.manualReductions || {})
            .filter(([, amount]) => amount > 0)
            .map(([id, amount]) => {
                const name = actor.effects.find((e) => Array.from(e.statuses).includes(id))?.name || id;
                return `${foundry.utils.escapeHTML(name)} (-${amount})`;
            });

        if (removed.length) {
            lines.push(`<p>${_loc('GodsMenu.AsfalothSchipRemovedConditions', { list: removed.join(', ') })}</p>`);
        }
        return lines.join('');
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
