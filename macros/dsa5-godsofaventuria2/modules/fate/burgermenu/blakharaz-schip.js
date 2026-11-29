import { registerSchipBurgerMenu } from './base-schip-menu.js';
import { prepareDemonConditionRemovals, applyDemonConditionRemovals } from '../fate-effects.js';

const EXCLUDED_TYPES = new Set([
    'liturgy',
    'ceremony',
    'blessing',
    'regenerate',
    'poison',
    'disease',
    'fallingDamage',
]);

registerSchipBurgerMenu({
    hookKey: 'dsa5-gods.blakharaz-schip',
    key: 'Blakharaz',
    abilityNameKey: 'GodsMenu.ArchdemonSchip.Blakharaz.Name',
    labelKey: 'GodsMenu.BlakharazSchipName',
    alreadyActiveKey: 'GodsMenu.BlakharazSchipAlreadyActive',
    matches: ({ testData }) => !!testData && !EXCLUDED_TYPES.has(testData.source?.type),
    isApplied: (rule, { dialog }) => rule.hasModifierApplied(dialog, _loc('GodsMenu.BlakharazSchipNameBonus')),
    beforeTrigger: async (_rule, { actor }) => {
        const prepared = await prepareDemonConditionRemovals(actor, 'Blakharaz');
        if (!prepared) return null;

        const fearedEffect = actor.hasCondition('feared');
        const fearedLevel = fearedEffect
            ? (fearedEffect.system?.condition?.value || fearedEffect.getFlag('dsa5', 'value') || 1)
            : 0;

        return {
            ...prepared,
            fearedLevel,
            fearedName: fearedEffect?.name || _loc('CONDITION.feared'),
        };
    },
    getRollDetails: (_dialogState, prepared) => {
        const lines = [`<p>${_loc('GodsMenu.BlakharazSchipNameBonus')}</p>`];
        if (prepared?.fearedLevel > 0) {
            lines.push(`<p>${_loc('GodsMenu.BlakharazSchipRemovedFear', {
                name: foundry.utils.escapeHTML(prepared.fearedName),
                amount: prepared.fearedLevel,
            })}</p>`);
        }
        return lines.join('');
    },
    onExecuted: async (_rule, { actor }, prepared) => {
        if (!prepared) return;
        await applyDemonConditionRemovals(actor, prepared.conditionsToRemove, prepared.manualReductions);
    },
    apply: (rule, { dialog }, prepared) => {
        if (prepared?.fearedLevel > 0) {
            const widget = rule.getSituationalModifiersWidget(dialog);
            if (typeof widget?.getModifiers === 'function' && typeof widget?.setModifiers === 'function') {
                const fearLabel = prepared.fearedName;
                const filtered = widget.getModifiers().filter(
                    (m) => m.name !== fearLabel && m.source !== fearLabel,
                );
                widget.setModifiers(filtered);
            }
        }

        rule.upsertModifier(dialog, {
            name: _loc('GodsMenu.BlakharazSchipNameBonus'),
            value: 4,
            selected: true,
            source: _loc('GodsMenu.BlakharazSchipSource'),
        });

        rule.getSituationalModifiersWidget(dialog)?.dispatchChange();
    },
});
