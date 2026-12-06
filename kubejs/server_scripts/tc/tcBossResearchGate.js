// Cataclysm boss kill -> Thaumcraft research discovery gate.
// Data-driven by kubejs/config/sunlit-boss-research-gate.json.
// TC4R's entity_triggers are thaumometer SCAN triggers, not kill triggers,
// so discovery is granted here through PlayerKnowledgeService.discoverResearch.
// Only discovery is granted: the player still pays the full aspect cost and warp.
var GATE_CONFIG = 'kubejs/config/sunlit-boss-research-gate.json';
var gate = null;
try {
  gate = JSON.parse(String(JsonIO.readString(GATE_CONFIG)));
} catch (error) {
  console.warn('[SUNLIT-GATE] cannot read ' + GATE_CONFIG + ': ' + error);
}

if (gate && gate.enabled) {
  var PKS = Java.loadClass('dev.tc4port.thaumcraft.common.PlayerKnowledgeService');
  var RK = Java.loadClass('dev.tc4port.thaumcraft.api.research.ResearchKey');

  EntityEvents.death(function (event) {
    var source = event.source;
    var player = source && source.player;
    if (!player || player.getType() !== 'minecraft:player') return;

    var killed = String(event.entity.type);
    var boss = null;
    Object.keys(gate.bosses).forEach(function (name) {
      if (gate.bosses[name] === killed) boss = name;
    });
    if (!boss) return;

    var knowledge = PKS.get(player);
    var discovered = 0;
    Object.keys(gate.gates).forEach(function (key) {
      if (gate.gates[key] !== boss) return;
      var research = RK.parse(key);
      if (knowledge.hasCompletedResearch(research)) return;
      if (PKS.discoverResearch(player, research)) discovered++;
    });
    if (discovered > 0) {
      console.info('[SUNLIT-GATE] ' + boss + ' -> ' + discovered + ' discoveries');
    }
  });
}
