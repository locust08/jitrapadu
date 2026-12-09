import { image, int, list, page, str, text, heading } from './helpers.ts'
import { media } from './media.ts'

const shared = (name: string, alt = '') => media('sites/figma-jitrapadu/shared/' + name, alt)

export const factory = page('factory', 'Our Factory', [
  image('hero_image_one'), image('hero_image_two'), heading('hero_title'),
  str('intro_eyebrow'), str('intro_title'), list('intro_copy', [text('text')]),
  list('intro_cards', [str('title'), text('text', 'Text (wrap words in ** to make them bold)'), image('image')], { count: 2 }),
  image('production_image'), str('production_title'), text('production_text', 'Production text (one paragraph per line)'),
  list('stats', [int('from', 'Number'), int('to', 'Upper number (optional)'), str('suffix'), str('unit'), str('label')], { count: 4 }),
  str('manufacturing_title'), text('manufacturing_text', 'Manufacturing text (one paragraph per line)'), list('capabilities', [str('title'), text('text'), image('image')]),
  str('workflow_eyebrow'), str('workflow_title'), list('workflow', [str('title'), text('text'), image('icon')]),
  image('quality_image'), str('quality_title'), text('quality_text', 'Quality text (one paragraph per line)'),
  str('benefits_title'), list('benefits', [str('title'), text('text'), image('icon')], { count: 4 }),
], {
  hero_image_one: shared('fa8df.png'),
  hero_image_two: shared('8562d.png'),
  production_image: shared('d6c79.png', 'Steel welding at the Jitrapadu factory'),
  quality_image: shared('273ae.png', 'Factory quality assurance'),
  hero_title: "Our Factory",
  intro_eyebrow: "Built Locally, Delivered with Control",
  intro_title: "In-house Steel Fabrication Capability, from Factory to Field",
  production_title: "Production Capacity & Delivery",
  production_text: "Jitrapadu’s production capability is supported by experienced manpower, efficient fabrication processes and structured project coordination to deliver reliable output within practical project timelines.",
  manufacturing_title: "In-House Fabrication & Manufacturing Capabilities",
  manufacturing_text: "Jitrapadu handles core steel fabrication work in-house, giving us greater control over production quality, design customisation and project delivery. Our fabrication team supports made-to-order and selected ready-stock structures based on project requirements and availability.\nOur facility is equipped with machinery and fabrication processes that support the production of telecom towers, poles, smart poles and custom steel structures.",
  workflow_eyebrow: "Our Workflow",
  workflow_title: "Factory-to-Field Workflow",
  quality_title: "Quality Built into Every Stage",
  quality_text: "From engineering design to fabrication and installation, our process is built around safety, reliability and long-term structural performance. Our structures are designed to comply with recognised engineering standards, while galvanising and coating requirements are handled according to project specifications.",
  benefits_title: "What Our Factory Means for Clients",
  intro_copy: [
    { text: "Our facility supports the manufacturing of towers, monopoles, smart poles, lamp poles, RDS structures and custom steel solutions. By combining engineering, fabrication and project execution under one coordinated process, we help clients move from design to deployment with fewer gaps and better accountability." },
  ],
  intro_cards: [
    { title: "Designed and Manufactured by Local Professionals", text: "Our solutions are developed by Malaysian professionals who understand local telco requirements, authority expectations, climate conditions and deployment challenges.", image: shared("547d3.png", "Local professionals fabricating steel infrastructure") },
    { title: "Klang-Based Manufacturing Facility", text: "Our factory is located in Jalan Kapar, Klang, with a covered facility of approximately **79,800 sq. ft**.", image: shared("95ce6.png", "Jitrapadu manufacturing facility in Klang") },
  ],
  stats: [
    { from: 10, suffix: '+', label: 'Certified Welders (CIDB/TWI)' },
    { from: 350, to: 500, unit: 'Tons', label: 'Production Capacity per Month' },
    { from: 2, to: 4, unit: 'Weeks', label: 'Average Turnaround from PO to Delivery' },
    { from: 60, suffix: '+', label: 'Skilled Workers' },
  ],
  capabilities: [
    { title: "CNC Plasma Plate Cutting", text: "Used for precision cutting of steel plates and components.", image: shared("bad8d.png", "CNC Plasma Plate Cutting") },
    { title: "Hydraulic Press Bending", text: "Our smart pole solutions support 5G, sensors, surveillance and connected urban infrastructure.", image: shared("abcbb.png", "Hydraulic Press Bending") },
    { title: "Automatic Welding", text: "Improves consistency and efficiency in selected welding processes.", image: shared("41119.png", "Automatic Welding") },
    { title: "Hot-Dip Galvanising", text: "Where specialised finishing is required, we coordinate with qualified third-party facilities to meet the required galvanising standards.", image: shared("97b49.png", "Hot-Dip Galvanising") },
    { title: "Angle Bar Stamping", text: "Used for marking and preparation of tower components.", image: shared("2ba06.png", "Angle Bar Stamping") },
    { title: "Certified Welding and Testing", text: "Our fabrication process is supported by certified welders and non-destructive testing where required.", image: shared("e2266.png", "Certified Welding and Testing") },
  ],
  workflow: [
    { title: "Technical Review", text: "Project requirements, drawings, load needs and deployment expectations are reviewed before production begins.", icon: shared("335fe.png") },
    { title: "Material Preparation", text: "Steel materials are checked and prepared according to the approved fabrication requirements.", icon: shared("4f3ed.png") },
    { title: "Cutting and Forming", text: "Components are cut, stamped, shaped and bent using suitable machinery and production methods.", icon: shared("82388.png") },
    { title: "Welding and Assembly Preparation", text: "We provide steel tower solutions for radar, broadcast and specialised communication infrastructure.", icon: shared("b8da7.png") },
    { title: "Galvanising and Coating", text: "Components are finished according to the required protection standard, including galvanising and coating where applicable.", icon: shared("0a76a.png") },
    { title: "Quality Inspection", text: "Finished components are inspected for dimensional accuracy, fabrication quality and readiness for delivery.", icon: shared("34802.png") },
    { title: "Delivery to Site", text: "Completed structures are packed, arranged and transported to the project site.", icon: shared("60a46.png") },
    { title: "Installation and Handover", text: "Our project team supports site erection, installation coordination and final handover.", icon: shared("c51ef.png") },
  ],
  benefits: [
    { title: "Better Quality Control", text: "In-house fabrication allows closer monitoring of workmanship and technical requirements.", icon: shared("4234d.png") },
    { title: "Faster Coordination", text: "Engineering, production and project teams can work together directly, reducing communication gaps.", icon: shared("70dab.png") },
    { title: "Greater Customisation", text: "We can adjust structure designs to meet different site, load and deployment requirements.", icon: shared("47c48.png") },
    { title: "More Reliable Delivery", text: "Clearer control over production helps improve scheduling, delivery planning and project accountability.", icon: shared("3c3e1.png") },
  ],
})
