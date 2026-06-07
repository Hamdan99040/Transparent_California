// ============================================================
//  Streaming Data Generator — No Memory Crash
//  Writes row-by-row directly to disk (never holds full array)
//  XLSX splits into files of 1,000,000 rows (Excel's limit is 1,048,576)
//  CSV is one continuous file, any size
//  Run:  node generate_data.js
// ============================================================

const XLSX = require('xlsx')
const fs   = require('fs')

// ── Set your row count here ──────────────────────────────────
const TOTAL_ROWS       = 3050000

// XLSX hard limit per file (Excel max is 1,048,576)
const XLSX_ROWS_PER_FILE = 1000000

// ── Fixed values ─────────────────────────────────────────────
const FIXED_FORMATTED_BY = 'needmorecoffee99040@gmail.com'
const FIXED_AGENCY_TYPE  = 'CI'
const FIXED_DIFFICULTY   = 'D'

// ── Name pools ───────────────────────────────────────────────
const FIRST_NAMES = [
  'James','Maria','David','Jennifer','Robert','Linda','Michael','Patricia',
  'William','Barbara','Richard','Susan','Joseph','Jessica','Thomas','Sarah',
  'Charles','Karen','Christopher','Lisa','Daniel','Nancy','Matthew','Betty',
  'Anthony','Margaret','Mark','Sandra','Donald','Ashley','Steven','Dorothy',
  'Paul','Kimberly','Andrew','Emily','Joshua','Donna','Kenneth','Michelle',
  'Kevin','Carol','Brian','Amanda','George','Melissa','Timothy','Deborah',
  'Ronald','Stephanie','Edward','Rebecca','Jason','Sharon','Jeffrey','Laura',
  'Ryan','Cynthia','Jacob','Kathleen','Gary','Amy','Nicholas','Angela',
  'Eric','Shirley','Jonathan','Anna','Stephen','Brenda','Larry','Pamela',
  'Justin','Emma','Scott','Nicole','Brandon','Helen','Benjamin','Samantha',
  'Samuel','Katherine','Frank','Christine','Gregory','Debra','Raymond','Rachel',
  'Alexander','Carolyn','Patrick','Janet','Jack','Catherine','Dennis','Maria',
  'Jerry','Heather','Tyler','Diane','Aaron','Julie','Jose','Joyce'
]

const LAST_NAMES = [
  'Smith','Johnson','Williams','Brown','Jones','Garcia','Miller','Davis',
  'Rodriguez','Martinez','Hernandez','Lopez','Gonzalez','Wilson','Anderson',
  'Thomas','Taylor','Moore','Jackson','Martin','Lee','Perez','Thompson',
  'White','Harris','Sanchez','Clark','Ramirez','Lewis','Robinson','Walker',
  'Young','Allen','King','Wright','Scott','Torres','Nguyen','Hill','Flores',
  'Green','Adams','Nelson','Baker','Hall','Rivera','Campbell','Mitchell',
  'Carter','Roberts','Gomez','Phillips','Evans','Turner','Diaz','Parker',
  'Cruz','Edwards','Collins','Reyes','Stewart','Morris','Morales','Murphy',
  'Cook','Rogers','Gutierrez','Ortiz','Morgan','Cooper','Peterson','Bailey',
  'Reed','Kelly','Howard','Ramos','Kim','Cox','Ward','Richardson','Watson',
  'Brooks','Chavez','Wood','James','Bennett','Gray','Mendoza','Ruiz',
  'Hughes','Price','Alvarez','Castillo','Sanders','Patel','Myers','Long',
  'Ross','Foster','Jimenez','Powell','Jenkins','Perry','Russell','Sullivan',
  'Bell','Coleman','Butler','Henderson','Barnes','Gonzales','Fisher','Vasquez'
]

const MIDDLE_NAMES = [
  'Anne','Marie','Lynn','Jean','Rose','Mae','Lee','Kay','Ann','Grace',
  'James','Ray','Wayne','Dale','Dean','Earl','Gene','Alan','Bruce',
  'Elizabeth','Catherine','Frances','Louise','Helen','Claire','Jane','Ruth',
  'Robert','John','William','Thomas','Michael','David','Paul','Mark'
]

const DEPARTMENTS = [
  'General Administration','Human Resources','Finance & Accounting',
  'Information Technology','Public Safety','Facilities Management',
  'Parks & Recreation','Public Works','Community Development',
  'Health Services','Transportation','Legal Services',
  'Planning & Zoning','Emergency Services','Environmental Affairs',
  'Library Services','Social Services','Budget & Management',
  'Procurement','Risk Management','Communications',
  'Engineering','Fleet Management','Animal Control',
  'Building & Safety','Economic Development','Housing Authority',
  'Senior Services','Youth Programs','Veterans Affairs'
]

const JOB_TITLES = [
  'Licensed Teacher','Licensed Substitute','Support Staff',
  'Licensed SPED Teacher','Licensed Administration','General Administration',
  'Kitchen Staff','Security Officer','Special Ed Sub',
  'Administrative Analyst','Senior Analyst','Program Manager',
  'Department Director','Deputy Director','Division Chief',
  'Budget Analyst','HR Specialist','Accounting Technician',
  'IT Specialist','Systems Administrator','Network Engineer',
  'Public Safety Officer','Fire Inspector','Code Enforcement Officer',
  'Maintenance Worker','Custodial Worker','Groundskeeper',
  'Recreation Coordinator','Social Worker','Case Manager',
  'Librarian','Library Assistant','Records Clerk',
  'Project Manager','Civil Engineer','Traffic Engineer',
  'Environmental Specialist','Planner','Permit Technician',
  'Fleet Mechanic','Animal Control Officer','Building Inspector',
  'Community Liaison','Grants Coordinator','Training Officer',
  'Veterans Service Rep','Youth Program Coordinator','Senior Services Manager',
  'Payroll Specialist','Procurement Analyst','Risk Analyst'
]

// ── Helpers ───────────────────────────────────────────────────
const pick = arr => arr[Math.floor(Math.random() * arr.length)]
const rand = (lo, hi, dp = 2) => parseFloat((Math.random() * (hi - lo) + lo).toFixed(dp))

function generatePay(job) {
  let lo = 25000, hi = 55000
  if (/administration|director|manager|chief|engineer/i.test(job)) { lo = 75000; hi = 130000 }
  else if (/licensed teacher|sped|substitute/i.test(job))          { lo = 28000; hi = 75000  }
  else if (/officer|specialist|analyst|coordinator/i.test(job))    { lo = 45000; hi = 90000  }
  else if (/assistant|clerk|technician|worker/i.test(job))         { lo = 18000; hi = 42000  }

  const base   = Math.random() < 0.08 ? 0 : rand(lo, hi)
  const ot     = Math.random() < 0.25 ? rand(200,  8000) : 0
  const oth1   = rand(100, 7000)
  const oth2   = Math.random() < 0.60 ? rand(50,  3000) : 0
  const oth3   = Math.random() < 0.40 ? rand(50,  2000) : 0
  const oth4   = Math.random() < 0.25 ? rand(50,  1500) : 0
  const oth5   = Math.random() < 0.15 ? rand(50,  1000) : 0
  const benee  = base > 0 ? rand(base * 0.08, base * 0.18) : 0
  const bener  = base > 0 ? rand(base * 0.10, base * 0.22) : 0
  const bendc  = Math.random() < 0.50 ? rand(500,  3000) : 0
  const benhw1 = base > 0 ? rand(3000, 18000) : 0
  const benhw2 = Math.random() < 0.40 ? rand(500,  3000) : 0
  const benhw3 = Math.random() < 0.30 ? rand(100,  1500) : 0
  const benhw4 = Math.random() < 0.20 ? rand(50,    800) : 0
  const benhw5 = Math.random() < 0.10 ? rand(50,    500) : 0
  const bens   = parseFloat((benhw1+benhw2+benhw3+benhw4+benhw5).toFixed(2))
  return { base, ot, oth1, oth2, oth3, oth4, oth5, benee, bener, bendc, benhw1, benhw2, benhw3, benhw4, benhw5, bens }
}

// Builds a single row as a plain array (order matches HEADERS)
function buildRowArray() {
  const fn   = pick(FIRST_NAMES)
  const ln   = pick(LAST_NAMES)
  const mn   = pick(MIDDLE_NAMES)
  const dept = pick(DEPARTMENTS)
  const job  = pick(JOB_TITLES)
  const pay  = generatePay(job)
  const note = Math.random() < 0.3
    ? pick(['Reviewed','Pending Review','Verified','Needs Update','Approved','On Leave','Part-Time','Seasonal'])
    : ''

  return [
    FIXED_FORMATTED_BY,
    FIXED_AGENCY_TYPE,
    FIXED_DIFFICULTY,
    `${fn} ${ln}`,
    `${fn} ${mn} ${ln}`,
    `${ln}, ${fn}`,
    `${ln}, ${fn} ${mn}`,
    ln, mn, fn,
    dept, job,
    pay.base, pay.ot,
    pay.oth1, pay.oth2, pay.oth3, pay.oth4, pay.oth5,
    pay.bens, pay.benee, pay.bener, pay.bendc,
    pay.benhw1, pay.benhw2, pay.benhw3, pay.benhw4, pay.benhw5,
    note
  ]
}

// ── Column definitions ────────────────────────────────────────
const HEADERS = [
  'FormattedBy','AgencyType','Difficulty',
  'FullName','FullNameMid','LastFirst','LastFirstMid',
  'LN','MN','FN','DEPT','Job',
  'Base','OT','OTH1','OTH2','OTH3','OTH4','OTH5',
  'BENS','BENEE','BENER','BENDC',
  'BENHW1','BENHW2','BENHW3','BENHW4','BENHW5',
  'Note'
]

const DESCRIPTIONS = [
  'Formatted By (Email)','Agency Type','Difficulty Level',
  'Full Name','Full Name with Middle','Last, First','Last, First Middle',
  'Last Name','Middle Name','First Name','Department','Job Title',
  '2029 Base Pay','Overtime Pay','Other Pay 1','Other Pay 2','Other Pay 3','Other Pay 4','Other Pay 5',
  'Total Benefits','PERS Retirement on Base','Employer Retirement','Deferred Comp',
  'Health Benefit 1 (Med)','Health Benefit 2 (Den)','Health Benefit 3 (Vis)','Health Benefit 4 (Life)','Health Benefit 5',
  'Notes'
]

const COL_WIDTHS = [32,12,12,22,28,22,30,16,14,14,28,30,14,12,12,12,12,12,12,14,14,14,14,14,14,14,14,14,20]

// ── CSV escape helper ─────────────────────────────────────────
const esc = v => {
  const s = (v === null || v === undefined) ? '' : String(v)
  return s.includes(',') || s.includes('"') || s.includes('\n')
    ? `"${s.replace(/"/g, '""')}"` : s
}

// ════════════════════════════════════════════════════════════════
//  1. STREAM CSV — writes line by line, no memory limit
// ════════════════════════════════════════════════════════════════
console.log(`\nGenerating ${TOTAL_ROWS.toLocaleString()} rows...`)
console.log('Writing CSV...')

const csvPath   = 'CY2029_Generated.csv'
const csvStream = fs.createWriteStream(csvPath, { encoding: 'utf8' })

csvStream.write(HEADERS.map(esc).join(',') + '\n')
csvStream.write(DESCRIPTIONS.map(esc).join(',') + '\n')

// ════════════════════════════════════════════════════════════════
//  2. XLSX — split into chunks of 1,000,000 rows
//     (Excel hard limit is 1,048,576 rows per sheet)
// ════════════════════════════════════════════════════════════════
const totalXlsxFiles = Math.ceil(TOTAL_ROWS / XLSX_ROWS_PER_FILE)
console.log(`Writing XLSX in ${totalXlsxFiles} file(s) of up to ${XLSX_ROWS_PER_FILE.toLocaleString()} rows each...`)

// We'll accumulate rows for the current XLSX file in a buffer
let xlsxBuffer    = [HEADERS, DESCRIPTIONS]
let xlsxFileIndex = 1
let xlsxRowCount  = 0

function flushXlsx(final = false) {
  const wb   = XLSX.utils.book_new()
  const ws   = XLSX.utils.aoa_to_sheet(xlsxBuffer)
  ws['!cols'] = COL_WIDTHS.map(w => ({ wch: w }))
  XLSX.utils.book_append_sheet(wb, ws, 'Data')

  const suffix   = totalXlsxFiles > 1 ? `_part${xlsxFileIndex}` : ''
  const filePath = `CY2029_Generated${suffix}.xlsx`
  XLSX.writeFile(wb, filePath)
  console.log(`  ✅ ${filePath}  (${(xlsxBuffer.length - 2).toLocaleString()} data rows)`)

  xlsxFileIndex++
  xlsxBuffer = [HEADERS, DESCRIPTIONS]   // reset buffer
  xlsxRowCount = 0
}

// ── Main loop — generate row by row ──────────────────────────
const LOG_EVERY = 100000
let totalBase  = 0
let totalBens  = 0
let activeRows = 0

for (let i = 0; i < TOTAL_ROWS; i++) {
  const row = buildRowArray()

  // CSV — write immediately
  csvStream.write(row.map(esc).join(',') + '\n')

  // XLSX buffer
  xlsxBuffer.push(row)
  xlsxRowCount++

  // Track stats (base=index 12, bens=index 19)
  if (row[12] > 0) { totalBase += row[12]; activeRows++ }
  totalBens += row[19]

  // Flush XLSX file when buffer hits the per-file limit
  if (xlsxRowCount === XLSX_ROWS_PER_FILE) {
    flushXlsx()
  }

  // Progress log
  if ((i + 1) % LOG_EVERY === 0) {
    process.stdout.write(`  Progress: ${(i + 1).toLocaleString()} / ${TOTAL_ROWS.toLocaleString()}\r`)
  }
}

// Flush any remaining rows into last XLSX file
if (xlsxRowCount > 0) {
  flushXlsx(true)
}

// Close CSV stream
csvStream.end(() => {
  console.log(`\n✅ CSV  → ${csvPath}`)

  // ── Summary ────────────────────────────────────────────────
  const avgBase = activeRows ? (totalBase / activeRows).toFixed(2) : 0
  console.log('\n─── Summary ──────────────────────────────────────')
  console.log(`  Total Rows     : ${TOTAL_ROWS.toLocaleString()}`)
  console.log(`  XLSX Files     : ${totalXlsxFiles}`)
  console.log(`  FormattedBy    : ${FIXED_FORMATTED_BY}`)
  console.log(`  AgencyType     : ${FIXED_AGENCY_TYPE}`)
  console.log(`  Difficulty     : ${FIXED_DIFFICULTY}`)
  console.log(`  Total Base Pay : $${totalBase.toLocaleString(undefined, { maximumFractionDigits: 0 })}`)
  console.log(`  Avg Base Pay   : $${Number(avgBase).toLocaleString()}`)
  console.log(`  Total Benefits : $${totalBens.toLocaleString(undefined, { maximumFractionDigits: 0 })}`)
  console.log('──────────────────────────────────────────────────')
})