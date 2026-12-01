"use strict";

// Echipament vizual procedural pentru sloturile de armură, coif, scut și accesorii.
// Modelele sunt create local în Three.js, fără descărcări suplimentare de asset-uri.

(function () {
    const SLOT_COLORS = {
        common: 0x8b8177, uncommon: 0x5f9b72, rare: 0x4f83c2,
        epic: 0x9b65d1, legendary: 0xd5a33b
    };
    const SLOT_GLOW = {
        common: 0x17120e, uncommon: 0x102016, rare: 0x101b30,
        epic: 0x24102e, legendary: 0x34210a
    };

    function rarityOf(item) { return item && SLOT_COLORS[item.rarity] ? item.rarity : "common"; }
    function metal(item, extra) {
        const r = rarityOf(item);
        return new THREE.MeshStandardMaterial({
            color: SLOT_COLORS[r], metalness: 0.78, roughness: 0.28,
            emissive: SLOT_GLOW[r], emissiveIntensity: 0.32,
            side: THREE.DoubleSide
        });
    }
    function addMesh(group, geometry, material, x, y, z, sx, sy, sz) {
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(x, y, z);
        if (sx !== undefined) mesh.scale.set(sx, sy, sz);
        mesh.castShadow = true; mesh.receiveShadow = true;
        group.add(mesh);
        return mesh;
    }
    function disposeGroup(group) {
        if (!group) return;
        group.traverse(function (o) {
            if (!o.isMesh) return;
            if (o.geometry) o.geometry.dispose();
            if (o.material) {
                if (Array.isArray(o.material)) o.material.forEach(function (m) { m.dispose(); });
                else o.material.dispose();
            }
        });
        if (group.parent) group.parent.remove(group);
    }
    function makeChest(item, h) {
        const g = new THREE.Group(), m = metal(item);
        const chest = new THREE.Mesh(new THREE.CylinderGeometry(h * 0.105, h * 0.145, h * 0.29, 8, 1, false), m);
        chest.position.set(0, h * 0.60, 0);
        chest.scale.z = 0.62;
        chest.castShadow = true; g.add(chest);
        const collar = addMesh(g, new THREE.TorusGeometry(h * 0.075, h * 0.018, 6, 12), m, 0, h * 0.755, 0, 1, 1, 0.72);
        collar.rotation.x = Math.PI / 2;
        [-1, 1].forEach(function (side) {
            const pad = addMesh(g, new THREE.SphereGeometry(h * 0.095, 10, 8), m, side * h * 0.155, h * 0.705, 0, 1.15, 0.62, 0.9);
            pad.rotation.z = side * -0.18;
            addMesh(g, new THREE.BoxGeometry(h * 0.035, h * 0.22, h * 0.018), m, side * h * 0.105, h * 0.60, h * 0.092);
        });
        const belt = addMesh(g, new THREE.TorusGeometry(h * 0.13, h * 0.018, 6, 14), m, 0, h * 0.475, 0, 1, 1, 0.62);
        belt.rotation.x = Math.PI / 2;
        return g;
    }
    function makeHelmet(item, h) {
        const g = new THREE.Group(), m = metal(item);
        addMesh(g, new THREE.SphereGeometry(h * 0.105, 12, 9, 0, Math.PI * 2, 0, Math.PI * 0.62), m, 0, h * 0.91, 0, 1.0, 0.92, 0.82);
        addMesh(g, new THREE.BoxGeometry(h * 0.17, h * 0.025, h * 0.12), m, 0, h * 0.865, h * 0.035);
        addMesh(g, new THREE.BoxGeometry(h * 0.025, h * 0.12, h * 0.025), m, 0, h * 1.015, 0);
        return g;
    }
    function makeShield(item, h) {
        const g = new THREE.Group(), m = metal(item);
        const s = new THREE.Shape();
        s.moveTo(0, h * 0.16); s.lineTo(h * 0.105, h * 0.11);
        s.lineTo(h * 0.09, -h * 0.06); s.lineTo(0, -h * 0.17);
        s.lineTo(-h * 0.09, -h * 0.06); s.lineTo(-h * 0.105, h * 0.11); s.closePath();
        const geo = new THREE.ExtrudeGeometry(s, { depth: h * 0.035, bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: h * 0.012, bevelThickness: h * 0.012 });
        const shield = addMesh(g, geo, m, 0, 0, 0);
        shield.rotation.y = Math.PI;
        const boss = addMesh(g, new THREE.SphereGeometry(h * 0.035, 8, 8), new THREE.MeshStandardMaterial({ color: 0xe7c77b, metalness: 0.9, roughness: 0.2 }), 0, 0, -h * 0.025);
        return g;
    }
    function makeBoots(item, h) {
        const g = new THREE.Group(), m = metal(item);
        [-1, 1].forEach(function (side) {
            addMesh(g, new THREE.CylinderGeometry(h * 0.055, h * 0.07, h * 0.15, 8), m, side * h * 0.075, h * 0.075, 0, 1, 1, 1.25);
            addMesh(g, new THREE.BoxGeometry(h * 0.13, h * 0.045, h * 0.19), m, side * h * 0.075, h * 0.025, h * 0.025);
        });
        return g;
    }
    function makeBracelet(item, h) {
        const g = new THREE.Group(), m = metal(item);
        [-1, 1].forEach(function (side) {
            const ring = addMesh(g, new THREE.TorusGeometry(h * 0.045, h * 0.012, 6, 12), m, side * h * 0.19, h * 0.53, 0, 1, 1, 0.7);
            ring.rotation.x = Math.PI / 2;
        });
        return g;
    }
    function makeNecklace(item, h) {
        const g = new THREE.Group(), m = metal(item);
        const ring = addMesh(g, new THREE.TorusGeometry(h * 0.07, h * 0.012, 6, 14), m, 0, h * 0.735, h * 0.04, 1, 1, 0.8);
        ring.rotation.x = Math.PI / 2;
        addMesh(g, new THREE.OctahedronGeometry(h * 0.035), new THREE.MeshStandardMaterial({ color: 0x63d9e8, metalness: 0.5, roughness: 0.2, emissive: 0x164c60 }), 0, h * 0.675, h * 0.09);
        return g;
    }
    function makeEarrings(item, h) {
        const g = new THREE.Group(), m = metal(item);
        [-1, 1].forEach(function (side) {
            addMesh(g, new THREE.TorusGeometry(h * 0.025, h * 0.008, 5, 9), m, side * h * 0.105, h * 0.86, 0, 1, 1, 1);
        });
        return g;
    }

    window.syncEquippedGearVisual = function () {
        if (typeof characterModel === "undefined" || !characterModel || typeof equipped === "undefined" || !window.THREE) return;
        const model = characterModel;
        const old = model.userData.gearVisualGroup;
        if (old) disposeGroup(old);
        const group = new THREE.Group();
        group.name = "equipped_gear_visuals";
        const h = (typeof PLAYER_HEIGHT === "number" && PLAYER_HEIGHT > 0) ? PLAYER_HEIGHT : 2.8;
        const makers = {
            armor: makeChest, helmet: makeHelmet, shield: makeShield,
            boots: makeBoots, bracelet: makeBracelet,
            necklace: makeNecklace, earring: makeEarrings
        };
        Object.keys(makers).forEach(function (slot) {
            const item = equipped[slot];
            if (!item) return;
            const piece = makers[slot](item, h);
            piece.name = "visual_" + slot;
            group.add(piece);
        });
        model.add(group);
        model.userData.gearVisualGroup = group;
        model.updateMatrixWorld(true);
    };

    console.info("Equipment visuals loaded.");
})();