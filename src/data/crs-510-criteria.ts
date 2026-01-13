// CRS Activity 510 - Floodplain Management Planning Criteria
// Based on FEMA CRS Coordinator's Manual (2025 Edition)

export interface CRSCriterionData {
  step: number
  subStep?: string
  itemCode: string
  title: string
  description: string
  maxPoints: number
  isRequired: boolean
  partialCreditAllowed: boolean
  scoringCap?: number
  dependencies?: string[]
  evaluationGuidance: string
  documentationRequired: string
  keywords: string[]
}

export const CRS_510_CRITERIA_2025: CRSCriterionData[] = [
  // STEP 1: ORGANIZE TO PREPARE THE PLAN
  {
    step: 1,
    subStep: 'a',
    itemCode: '510.a.1',
    title: 'Planning Process Documented',
    description: 'The planning process must be documented in the plan itself.',
    maxPoints: 10,
    isRequired: true,
    partialCreditAllowed: false,
    evaluationGuidance: 'Verify that the plan includes a description of the planning process used to develop the plan. Look for a dedicated section describing methodology, timeline, and approach.',
    documentationRequired: 'Plan section describing the planning process, methodology, and timeline.',
    keywords: ['planning process', 'methodology', 'plan development', 'planning approach', 'how the plan was developed']
  },
  {
    step: 1,
    subStep: 'b',
    itemCode: '510.a.2',
    title: 'Planning Committee Established',
    description: 'A planning committee or team was established to oversee the development of the plan.',
    maxPoints: 15,
    isRequired: true,
    partialCreditAllowed: true,
    evaluationGuidance: 'Look for documentation of a formal planning committee with named members and their affiliations. Verify representation from multiple departments/agencies.',
    documentationRequired: 'List of planning committee members with names, titles, and organizations. Meeting attendance records.',
    keywords: ['planning committee', 'planning team', 'steering committee', 'working group', 'task force', 'committee members']
  },
  {
    step: 1,
    subStep: 'c',
    itemCode: '510.a.3',
    title: 'Public Involvement in Planning',
    description: 'The public was involved in the planning process through meetings, surveys, or other outreach.',
    maxPoints: 25,
    isRequired: true,
    partialCreditAllowed: true,
    evaluationGuidance: 'Document public meetings held, attendance numbers, survey responses, and how public input was incorporated. Look for meeting notices, sign-in sheets, and summaries of public comments.',
    documentationRequired: 'Public meeting notices, sign-in sheets, meeting minutes, survey results, documentation of how public input was incorporated.',
    keywords: ['public meeting', 'public hearing', 'community input', 'public comment', 'stakeholder', 'citizen participation', 'outreach', 'survey']
  },
  {
    step: 1,
    subStep: 'd',
    itemCode: '510.a.4',
    title: 'Coordination with Other Agencies',
    description: 'The planning process included coordination with neighboring communities, regional agencies, and state/federal agencies.',
    maxPoints: 20,
    isRequired: false,
    partialCreditAllowed: true,
    evaluationGuidance: 'Look for evidence of outreach to and coordination with neighboring jurisdictions, regional planning agencies, state emergency management, FEMA, and other relevant agencies.',
    documentationRequired: 'Correspondence with agencies, meeting records, letters of support or participation, agency review comments.',
    keywords: ['coordination', 'neighboring communities', 'regional', 'state agency', 'federal agency', 'FEMA', 'intergovernmental', 'multi-jurisdictional']
  },

  // STEP 2: ASSESS THE HAZARD
  {
    step: 2,
    subStep: 'a',
    itemCode: '510.b.1',
    title: 'Flood Hazard Identification',
    description: 'The plan identifies and describes flood hazards affecting the community.',
    maxPoints: 20,
    isRequired: true,
    partialCreditAllowed: true,
    evaluationGuidance: 'Verify the plan includes maps and descriptions of flood-prone areas, including SFHA boundaries, historical flood events, and flood sources.',
    documentationRequired: 'Flood hazard maps, FIRM references, descriptions of flood sources (rivers, streams, coastal), historical flood data.',
    keywords: ['flood hazard', 'flood zone', 'SFHA', 'special flood hazard area', 'floodplain', '100-year flood', 'base flood', 'FIRM', 'flood insurance rate map']
  },
  {
    step: 2,
    subStep: 'b',
    itemCode: '510.b.2',
    title: 'Historical Flood Events',
    description: 'The plan documents historical flood events and their impacts.',
    maxPoints: 15,
    isRequired: true,
    partialCreditAllowed: true,
    evaluationGuidance: 'Look for a comprehensive list of past flood events with dates, flood depths, damages, and affected areas. Include both declared disasters and smaller events.',
    documentationRequired: 'List of historical floods with dates, descriptions, damage estimates, affected areas, and sources of information.',
    keywords: ['historical flood', 'past flood', 'flood history', 'flood event', 'flood damage', 'disaster declaration', 'flood of record']
  },
  {
    step: 2,
    subStep: 'c',
    itemCode: '510.b.3',
    title: 'Future Conditions Assessment',
    description: 'The plan assesses potential future flood conditions including climate change impacts and development patterns.',
    maxPoints: 25,
    isRequired: false,
    partialCreditAllowed: true,
    evaluationGuidance: 'Look for analysis of how flood hazards may change due to climate change, sea level rise, increased precipitation, and land use changes.',
    documentationRequired: 'Climate change projections, sea level rise scenarios, future development analysis, watershed changes assessment.',
    keywords: ['future conditions', 'climate change', 'sea level rise', 'future development', 'projected', 'scenario', 'long-term', 'watershed changes']
  },
  {
    step: 2,
    subStep: 'd',
    itemCode: '510.b.4',
    title: 'Natural Floodplain Functions',
    description: 'The plan identifies natural floodplain functions and their importance.',
    maxPoints: 15,
    isRequired: false,
    partialCreditAllowed: true,
    evaluationGuidance: 'Verify the plan discusses natural and beneficial functions of floodplains including water quality, habitat, groundwater recharge, and flood storage.',
    documentationRequired: 'Description of natural floodplain functions, maps of natural areas, discussion of ecosystem services.',
    keywords: ['natural functions', 'beneficial functions', 'wetlands', 'habitat', 'water quality', 'groundwater recharge', 'flood storage', 'ecosystem', 'natural areas']
  },

  // STEP 3: ASSESS THE PROBLEM
  {
    step: 3,
    subStep: 'a',
    itemCode: '510.c.1',
    title: 'Repetitive Loss Properties',
    description: 'The plan identifies and analyzes repetitive loss properties.',
    maxPoints: 25,
    isRequired: true,
    partialCreditAllowed: true,
    evaluationGuidance: 'Look for identification of repetitive loss (RL) and severe repetitive loss (SRL) properties, their locations, and analysis of why they flood repeatedly.',
    documentationRequired: 'RL/SRL property counts, general location information (protecting privacy), analysis of flood causes for these properties.',
    keywords: ['repetitive loss', 'RL', 'severe repetitive loss', 'SRL', 'multiple claims', 'NFIP claims', 'flood insurance claims']
  },
  {
    step: 3,
    subStep: 'b',
    itemCode: '510.c.2',
    title: 'Critical Facilities Assessment',
    description: 'The plan identifies critical facilities in flood hazard areas.',
    maxPoints: 20,
    isRequired: true,
    partialCreditAllowed: true,
    evaluationGuidance: 'Verify identification of critical facilities (hospitals, fire stations, schools, utilities) in or near flood zones with assessment of their vulnerability.',
    documentationRequired: 'List of critical facilities, their locations relative to flood zones, vulnerability assessment.',
    keywords: ['critical facilities', 'essential facilities', 'hospital', 'fire station', 'police', 'school', 'utility', 'infrastructure', 'vulnerable facilities']
  },
  {
    step: 3,
    subStep: 'c',
    itemCode: '510.c.3',
    title: 'Vulnerability Assessment',
    description: 'The plan includes a comprehensive vulnerability assessment of structures and infrastructure.',
    maxPoints: 30,
    isRequired: true,
    partialCreditAllowed: true,
    evaluationGuidance: 'Look for analysis of buildings at risk, estimated damages, population affected, and economic impacts of flooding.',
    documentationRequired: 'Building counts in flood zones, damage estimates, population exposure analysis, economic impact assessment.',
    keywords: ['vulnerability', 'risk assessment', 'exposure', 'buildings at risk', 'damage estimate', 'loss estimate', 'economic impact', 'population at risk']
  },

  // STEP 4: SET GOALS
  {
    step: 4,
    subStep: 'a',
    itemCode: '510.d.1',
    title: 'Flood Mitigation Goals',
    description: 'The plan establishes clear goals for reducing flood losses.',
    maxPoints: 15,
    isRequired: true,
    partialCreditAllowed: true,
    evaluationGuidance: 'Verify the plan includes specific, measurable goals related to reducing flood damages, protecting lives, and reducing repetitive losses.',
    documentationRequired: 'Written goal statements specifically addressing flood hazard reduction.',
    keywords: ['goal', 'objective', 'reduce flood', 'minimize damage', 'protect', 'mitigation goal', 'flood reduction']
  },
  {
    step: 4,
    subStep: 'b',
    itemCode: '510.d.2',
    title: 'Goals Address Identified Problems',
    description: 'The goals specifically address the flood problems identified in the assessment.',
    maxPoints: 15,
    isRequired: true,
    partialCreditAllowed: true,
    evaluationGuidance: 'Check that goals directly relate to the hazards, vulnerabilities, and problems identified in Steps 2 and 3.',
    documentationRequired: 'Clear linkage between identified problems and stated goals.',
    keywords: ['address', 'respond to', 'target', 'focus on', 'linked to', 'based on assessment']
  },

  // STEP 5: REVIEW POSSIBLE ACTIVITIES
  {
    step: 5,
    subStep: 'a',
    itemCode: '510.e.1',
    title: 'Preventive Activities Reviewed',
    description: 'The plan reviews preventive measures including regulations, planning, and open space preservation.',
    maxPoints: 20,
    isRequired: true,
    partialCreditAllowed: true,
    evaluationGuidance: 'Look for discussion of zoning, subdivision regulations, building codes, comprehensive planning, and open space acquisition as mitigation options.',
    documentationRequired: 'Analysis of preventive measures, their applicability, and effectiveness.',
    keywords: ['preventive', 'zoning', 'regulation', 'building code', 'subdivision', 'open space', 'land use', 'comprehensive plan']
  },
  {
    step: 5,
    subStep: 'b',
    itemCode: '510.e.2',
    title: 'Property Protection Activities Reviewed',
    description: 'The plan reviews property protection measures including elevation, acquisition, and retrofitting.',
    maxPoints: 20,
    isRequired: true,
    partialCreditAllowed: true,
    evaluationGuidance: 'Verify discussion of elevation, acquisition/demolition, relocation, dry/wet floodproofing, and barriers as options.',
    documentationRequired: 'Analysis of property protection options, costs, and applicability to local conditions.',
    keywords: ['elevation', 'acquisition', 'buyout', 'relocation', 'floodproofing', 'retrofit', 'property protection', 'barriers']
  },
  {
    step: 5,
    subStep: 'c',
    itemCode: '510.e.3',
    title: 'Structural Projects Reviewed',
    description: 'The plan reviews structural flood control projects.',
    maxPoints: 20,
    isRequired: false,
    partialCreditAllowed: true,
    scoringCap: 50,
    evaluationGuidance: 'Look for analysis of levees, dams, channel modifications, stormwater management, and other structural solutions.',
    documentationRequired: 'Discussion of structural options, feasibility, costs, and environmental considerations.',
    keywords: ['structural', 'levee', 'dam', 'channel', 'stormwater', 'drainage', 'detention', 'retention', 'flood control']
  },
  {
    step: 5,
    subStep: 'd',
    itemCode: '510.e.4',
    title: 'Emergency Services Reviewed',
    description: 'The plan reviews emergency services including warning systems and response procedures.',
    maxPoints: 15,
    isRequired: true,
    partialCreditAllowed: true,
    evaluationGuidance: 'Verify discussion of flood warning, emergency response, evacuation planning, and post-flood recovery.',
    documentationRequired: 'Analysis of emergency service capabilities and needs.',
    keywords: ['emergency', 'warning', 'evacuation', 'response', 'recovery', 'alert', 'notification', 'shelter']
  },
  {
    step: 5,
    subStep: 'e',
    itemCode: '510.e.5',
    title: 'Public Information Activities Reviewed',
    description: 'The plan reviews public information and outreach activities.',
    maxPoints: 15,
    isRequired: true,
    partialCreditAllowed: true,
    evaluationGuidance: 'Look for discussion of outreach programs, hazard disclosure, flood insurance promotion, and educational initiatives.',
    documentationRequired: 'Analysis of public information options and their effectiveness.',
    keywords: ['public information', 'outreach', 'education', 'awareness', 'disclosure', 'flood insurance', 'communication']
  },

  // STEP 6: DRAFT AN ACTION PLAN
  {
    step: 6,
    subStep: 'a',
    itemCode: '510.f.1',
    title: 'Action Items Identified',
    description: 'The plan includes specific action items to implement the mitigation strategy.',
    maxPoints: 30,
    isRequired: true,
    partialCreditAllowed: true,
    evaluationGuidance: 'Verify the plan includes a list of specific, actionable mitigation projects and activities.',
    documentationRequired: 'List of action items with descriptions.',
    keywords: ['action item', 'action plan', 'mitigation action', 'project', 'activity', 'implementation', 'strategy']
  },
  {
    step: 6,
    subStep: 'b',
    itemCode: '510.f.2',
    title: 'Prioritization of Actions',
    description: 'Action items are prioritized based on defined criteria.',
    maxPoints: 20,
    isRequired: true,
    partialCreditAllowed: true,
    evaluationGuidance: 'Look for a prioritization methodology and ranking of actions (high, medium, low or similar system).',
    documentationRequired: 'Prioritization criteria and ranked list of actions.',
    keywords: ['priority', 'prioritize', 'ranking', 'high priority', 'medium priority', 'low priority', 'criteria']
  },
  {
    step: 6,
    subStep: 'c',
    itemCode: '510.f.3',
    title: 'Implementation Responsibility',
    description: 'Each action item identifies the responsible party for implementation.',
    maxPoints: 15,
    isRequired: true,
    partialCreditAllowed: true,
    evaluationGuidance: 'Verify each action item identifies a specific department, agency, or position responsible for implementation.',
    documentationRequired: 'Responsible party identified for each action item.',
    keywords: ['responsible', 'responsibility', 'lead agency', 'department', 'assigned to', 'implementation lead']
  },
  {
    step: 6,
    subStep: 'd',
    itemCode: '510.f.4',
    title: 'Timeline for Implementation',
    description: 'Action items include timelines or target dates for completion.',
    maxPoints: 15,
    isRequired: true,
    partialCreditAllowed: true,
    evaluationGuidance: 'Look for specific timeframes, target dates, or phasing for each action item.',
    documentationRequired: 'Timeline, target date, or timeframe for each action.',
    keywords: ['timeline', 'timeframe', 'target date', 'completion date', 'schedule', 'by 2025', 'within', 'years']
  },
  {
    step: 6,
    subStep: 'e',
    itemCode: '510.f.5',
    title: 'Funding Sources Identified',
    description: 'Potential funding sources are identified for action items.',
    maxPoints: 15,
    isRequired: false,
    partialCreditAllowed: true,
    evaluationGuidance: 'Verify discussion of potential funding sources including grants, local budgets, and other resources.',
    documentationRequired: 'List of potential funding sources for mitigation actions.',
    keywords: ['funding', 'budget', 'grant', 'FEMA', 'HMGP', 'BRIC', 'FMA', 'cost', 'finance', 'resources']
  },

  // STEP 7: ADOPT THE PLAN
  {
    step: 7,
    subStep: 'a',
    itemCode: '510.g.1',
    title: 'Plan Adopted by Governing Body',
    description: 'The plan was formally adopted by the community\'s governing body.',
    maxPoints: 25,
    isRequired: true,
    partialCreditAllowed: false,
    evaluationGuidance: 'Verify adoption by resolution or ordinance from the governing body (city council, board of selectmen, etc.).',
    documentationRequired: 'Adoption resolution or ordinance with date and signatures.',
    keywords: ['adopted', 'adoption', 'resolution', 'ordinance', 'approved', 'governing body', 'city council', 'board of selectmen', 'commissioners']
  },
  {
    step: 7,
    subStep: 'b',
    itemCode: '510.g.2',
    title: 'FEMA Approval (DMA Compliance)',
    description: 'The plan received FEMA approval under the Disaster Mitigation Act.',
    maxPoints: 25,
    isRequired: true,
    partialCreditAllowed: false,
    dependencies: ['DMA_APPROVAL'],
    evaluationGuidance: 'Verify FEMA approval letter for the hazard mitigation plan.',
    documentationRequired: 'FEMA approval letter with date.',
    keywords: ['FEMA approved', 'DMA', 'Disaster Mitigation Act', 'approval letter', 'approvable pending adoption']
  },

  // STEP 8: IMPLEMENT, EVALUATE, AND REVISE
  {
    step: 8,
    subStep: 'a',
    itemCode: '510.h.1',
    title: 'Implementation Procedures',
    description: 'The plan describes how it will be implemented.',
    maxPoints: 15,
    isRequired: true,
    partialCreditAllowed: true,
    evaluationGuidance: 'Look for description of how the community will carry out the action plan and integrate it into other planning mechanisms.',
    documentationRequired: 'Implementation procedures section in the plan.',
    keywords: ['implementation', 'carry out', 'execute', 'integrate', 'incorporate', 'procedures']
  },
  {
    step: 8,
    subStep: 'b',
    itemCode: '510.h.2',
    title: 'Monitoring and Evaluation',
    description: 'The plan includes procedures for monitoring progress and evaluating effectiveness.',
    maxPoints: 20,
    isRequired: true,
    partialCreditAllowed: true,
    evaluationGuidance: 'Verify the plan describes how progress will be tracked and how the plan\'s effectiveness will be measured.',
    documentationRequired: 'Monitoring and evaluation procedures, metrics, and responsible parties.',
    keywords: ['monitor', 'evaluate', 'track', 'progress', 'effectiveness', 'measure', 'review', 'assess']
  },
  {
    step: 8,
    subStep: 'c',
    itemCode: '510.h.3',
    title: 'Plan Maintenance and Update',
    description: 'The plan includes procedures for regular updates and maintenance.',
    maxPoints: 20,
    isRequired: true,
    partialCreditAllowed: true,
    evaluationGuidance: 'Look for a maintenance schedule, update triggers, and procedures for keeping the plan current.',
    documentationRequired: 'Plan maintenance schedule and update procedures.',
    keywords: ['update', 'maintain', 'maintenance', 'revise', 'revision', 'five-year', '5-year', 'annual review']
  },

  // STEP 9: REPETITIVE LOSS AREA ANALYSIS (RLAA)
  {
    step: 9,
    subStep: 'a',
    itemCode: '510.i.1',
    title: 'RLAA Conducted',
    description: 'A Repetitive Loss Area Analysis was conducted for areas with repetitive loss properties.',
    maxPoints: 50,
    isRequired: false,
    partialCreditAllowed: true,
    dependencies: ['RL_PROPERTIES'],
    evaluationGuidance: 'Verify detailed analysis of repetitive loss areas including causes of flooding, mitigation alternatives, and recommended actions.',
    documentationRequired: 'RLAA report with analysis of RL areas, causes, and mitigation recommendations.',
    keywords: ['RLAA', 'repetitive loss area analysis', 'RL area', 'detailed analysis', 'mitigation alternatives']
  },
  {
    step: 9,
    subStep: 'b',
    itemCode: '510.i.2',
    title: 'RLAA Mitigation Actions',
    description: 'Specific mitigation actions are identified for repetitive loss areas.',
    maxPoints: 30,
    isRequired: false,
    partialCreditAllowed: true,
    dependencies: ['510.i.1'],
    evaluationGuidance: 'Look for specific, prioritized actions to address flooding in RL areas.',
    documentationRequired: 'List of mitigation actions specific to RL areas with priorities and timelines.',
    keywords: ['RL mitigation', 'repetitive loss action', 'RL area action', 'address RL', 'reduce RL']
  },

  // STEP 10: CREDIT FOR PROGRESS REPORTS
  {
    step: 10,
    subStep: 'a',
    itemCode: '510.j.1',
    title: 'Annual Progress Report',
    description: 'Annual progress reports are submitted documenting implementation of the plan.',
    maxPoints: 20,
    isRequired: false,
    partialCreditAllowed: true,
    evaluationGuidance: 'Verify annual progress reports are prepared and submitted, documenting actions completed and plan updates.',
    documentationRequired: 'Annual progress reports with status of action items.',
    keywords: ['progress report', 'annual report', 'status report', 'implementation progress', 'actions completed']
  },
  {
    step: 10,
    subStep: 'b',
    itemCode: '510.j.2',
    title: 'Progress Report Shows Implementation',
    description: 'Progress reports demonstrate actual implementation of mitigation actions.',
    maxPoints: 30,
    isRequired: false,
    partialCreditAllowed: true,
    dependencies: ['510.j.1'],
    evaluationGuidance: 'Look for evidence of completed actions, ongoing projects, and measurable progress toward goals.',
    documentationRequired: 'Documentation of completed actions, project status, and outcomes.',
    keywords: ['completed', 'implemented', 'achieved', 'progress made', 'actions taken', 'projects completed']
  }
]

export const CRS_510_STEPS = [
  { step: 1, title: 'Organize to Prepare the Plan', maxPoints: 70 },
  { step: 2, title: 'Assess the Hazard', maxPoints: 75 },
  { step: 3, title: 'Assess the Problem', maxPoints: 75 },
  { step: 4, title: 'Set Goals', maxPoints: 30 },
  { step: 5, title: 'Review Possible Activities', maxPoints: 90 },
  { step: 6, title: 'Draft an Action Plan', maxPoints: 95 },
  { step: 7, title: 'Adopt the Plan', maxPoints: 50 },
  { step: 8, title: 'Implement, Evaluate, and Revise', maxPoints: 55 },
  { step: 9, title: 'Repetitive Loss Area Analysis', maxPoints: 80 },
  { step: 10, title: 'Credit for Progress Reports', maxPoints: 50 }
]

export function calculateMaxPossibleScore(): number {
  return CRS_510_CRITERIA_2025.reduce((sum, criterion) => sum + criterion.maxPoints, 0)
}

export function getStepCriteria(step: number): CRSCriterionData[] {
  return CRS_510_CRITERIA_2025.filter(c => c.step === step)
}

export function getCriterionByCode(code: string): CRSCriterionData | undefined {
  return CRS_510_CRITERIA_2025.find(c => c.itemCode === code)
}
