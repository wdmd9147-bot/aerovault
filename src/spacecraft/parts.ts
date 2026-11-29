/**
 * Selectable components of SMDL-01 and the educational content shown for
 * each. SMDL-01 is a fictional concept spacecraft: every number in `specs`
 * is an illustrative, simulated value, and the UI labels them as such. The
 * `fact` lines are general, real-world aerospace facts.
 */

export const PART_IDS = ['fuselage', 'wings', 'cockpit', 'engines', 'tail'] as const
export type PartId = (typeof PART_IDS)[number]

export type PartInfo = {
  id: PartId
  name: string
  /** One-line role, shown under the name. */
  role: string
  /** What the component does. */
  purpose: string
  /** How it contributes to the spacecraft as a whole. */
  contribution: string
  /** A general, real-world aerospace fact. */
  fact: string
  /** Illustrative values for the fictional SMDL-01 (always labelled simulated). */
  specs: { label: string; value: string }[]
}

export const PARTS: Record<PartId, PartInfo> = {
  fuselage: {
    id: 'fuselage',
    name: 'Main fuselage',
    role: 'Structural spine and lifting body',
    purpose:
      'The central body carries the crew compartment, the payload bay and most of the systems: power, life support, avionics and propellant tanks.',
    contribution:
      'Every other component attaches to it. Its flattened shape is a "lifting body", so the hull itself helps generate lift when the craft returns through the atmosphere.',
    fact: 'Lifting-body designs, such as NASA’s experimental X-24 and HL-10 aircraft, showed that a wingless body shape can glide and land like an aeroplane.',
    specs: [
      { label: 'Length', value: '32 m' },
      { label: 'Payload bay', value: '9 × 2.4 m' },
      { label: 'Dry mass', value: '41 t' },
    ],
  },
  wings: {
    id: 'wings',
    name: 'Wings',
    role: 'Cranked delta wing and canards',
    purpose:
      'The swept delta wing and the small forward canards provide lift and pitch control while the craft flies through the atmosphere.',
    contribution:
      'They let a returning spacecraft glide to a runway landing instead of falling under parachutes. The broad, swept shape also spreads re-entry heating over a large area.',
    fact: 'The Space Shuttle orbiter used a double-delta wing, with two sweep angles, to balance high-speed stability against low-speed landing performance.',
    specs: [
      { label: 'Wingspan', value: '27 m' },
      { label: 'Leading-edge sweep', value: '62°' },
      { label: 'Wing area', value: '310 m²' },
    ],
  },
  cockpit: {
    id: 'cockpit',
    name: 'Cockpit',
    role: 'Crew station and forward view',
    purpose:
      'The pressurised flight deck where the crew monitor systems and pilot the craft, with a forward canopy for docking, approach and landing.',
    contribution:
      'It concentrates the controls, displays and communication links that tie every other subsystem together during a mission.',
    fact: 'Spacecraft windows are built from several panes, so the cabin stays sealed even if an outer pane is damaged by heat or debris.',
    specs: [
      { label: 'Crew', value: '4' },
      { label: 'Window panes', value: '3 per window' },
      { label: 'Cabin pressure', value: '101 kPa' },
    ],
  },
  engines: {
    id: 'engines',
    name: 'Engines',
    role: 'Three-engine main propulsion cluster',
    purpose:
      'Three rocket engines produce thrust by expelling hot exhaust gas through bell-shaped nozzles at very high speed.',
    contribution:
      'They provide the large changes in velocity needed to reach orbit, change orbits and slow down for re-entry. The cluster layout keeps thrust centred on the craft.',
    fact: 'Unlike jet engines, rocket engines carry their own oxidiser as well as fuel, so they work in the vacuum of space where there is no air to burn.',
    specs: [
      { label: 'Engines', value: '3' },
      { label: 'Thrust (vacuum, each)', value: '650 kN' },
      { label: 'Propellants', value: 'Liquid methane / oxygen' },
    ],
  },
  tail: {
    id: 'tail',
    name: 'Tail stabilisers',
    role: 'Wingtip fins and dorsal fin',
    purpose:
      'The vertical surfaces keep the nose pointing into the airflow and provide yaw (side-to-side) control during atmospheric flight.',
    contribution:
      'They stabilise the craft through re-entry and landing. In space they do nothing, because there is no air: small thrusters control attitude instead.',
    fact: 'In the vacuum of space, aerodynamic surfaces have no effect, so spacecraft steer with small reaction control thrusters.',
    specs: [
      { label: 'Fins', value: '3' },
      { label: 'Fin height', value: '4.2 m' },
      { label: 'Rudder deflection', value: '±25°' },
    ],
  },
}
