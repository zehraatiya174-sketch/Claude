/**
 * Browser-only data simulator. Feeds the same `{ action, data }`
 * messages the Lua client sends, so every module can be developed,
 * reviewed and screenshotted without a FiveM server. Never bundled
 * into the in-game build path (main.js only imports it in a browser).
 */
import { emitNui } from '../composables/useNui'

export function startDevMock() {
  emitNui('hud:config', {
    server: {
      name: 'Huzaifa Roleplay',
      logo: 'logo.svg',
      discord: 'discord.gg/huzaifa',
      website: 'huzaifarp.com',
      maxPlayers: 128,
    },
    playerId: 314,
  })

  emitNui('hud:players', 87)
  emitNui('hud:ping', 42)
  emitNui('hud:restart', Math.floor(Date.now() / 1000) + 3 * 3600)

  const money = { cash: 50688, bank: 2850000, crypto: 778 }
  emitNui('hud:money', { ...money })

  // Simulate income/expenses so the flash + rolling animation shows
  setInterval(() => {
    const swing = Math.random()
    if (swing < 0.4) money.cash += Math.floor(Math.random() * 2500)
    else if (swing < 0.7) money.cash = Math.max(0, money.cash - Math.floor(Math.random() * 1800))
    else money.bank += Math.floor(Math.random() * 20000) - 8000
    emitNui('hud:money', { ...money })
  }, 4000)

  setInterval(() => {
    emitNui('hud:ping', 30 + Math.floor(Math.random() * 40))
  }, 5000)

  // Chat: seed a believable RP scroll, then trickle new lines
  const chatSeed = [
    { role: 'system', author: 'Server', message: 'Welcome to Huzaifa Roleplay! Type /help for commands.' },
    { role: 'admin', author: 'Kaan [1]', message: 'Server restart in 3 hours — wrap up long scenes.' },
    { role: 'police', author: 'Officer Reed [23]', message: '10-90 in progress at Legion Square, requesting backup.' },
    { role: 'ems', author: 'Dr. Vale [45]', message: 'EMS en route to Alta Street, 2 minutes out.' },
    { role: 'ad', author: 'Nova Motors [67]', message: 'Selling Sultan RS, full tune. Price negotiable.' },
    { role: 'ooc', author: 'Jax [88]', message: 'Anyone else getting rain? My shaders look wild.' },
    { role: 'me', author: 'Lena [12]', message: 'checks her watch and sighs.' },
    { role: 'do', author: 'Lena [12]', message: 'A faint smell of gasoline hangs in the air.' },
    { role: 'gang', author: 'Vagos [30]', message: 'Meeting at the yard in 10.' },
    { role: 'family', author: 'Marchetti [7]', message: 'Dinner at the villa tonight, all invited.' },
    { role: 'local', author: 'Big Mike [102]', message: 'Yo, taxi to the airport? Paying well.' },
  ]
  chatSeed.forEach((entry, index) => {
    setTimeout(() => emitNui('hud:chat:message', entry), 200 * index)
  })
  setInterval(() => {
    const entry = chatSeed[Math.floor(Math.random() * chatSeed.length)]
    emitNui('hud:chat:message', entry)
  }, 9000)

  // Press T in the browser to test the chat input like in-game
  window.addEventListener('keydown', (event) => {
    if (event.key.toLowerCase() === 't' && !event.repeat) emitNui('hud:chat:open', true)
  })

  // Location: rotate heading and wander between streets
  let degrees = 310
  emitNui('hud:location', {
    street: 'Alta Street',
    crossing: 'Vinewood Blvd',
    zone: 'Mission Row',
    heading: 'NW',
    degrees,
    postal: '412',
    weather: 'Sunny',
  })
  const cardinals = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
  setInterval(() => {
    degrees = (degrees + 7) % 360
    emitNui('hud:location', {
      degrees,
      heading: cardinals[Math.round(degrees / 45) % 8],
    })
  }, 400)

  // Voice: talk in bursts, hop ranges occasionally
  emitNui('hud:voice', { available: true, range: 2, radio: 42 })
  setInterval(() => {
    emitNui('hud:voice', { talking: Math.random() > 0.5 })
  }, 2500)
  setInterval(() => {
    emitNui('hud:voice', { range: 1 + Math.floor(Math.random() * 3) })
  }, 8000)

  // Vehicle: press V in the browser to hop in/out; drives a fake
  // acceleration curve with gears, RPM and occasional indicators.
  let driving = false
  let simSpeed = 0
  let vehicleTimer = null
  const toggleVehicle = () => {
    driving = !driving
    if (driving) {
      emitNui('hud:vehicle:enter', { name: 'Sultan RS', class: 4, seatbelt: false })
      emitNui('hud:vehicle', {
        speed: 0, rpm: 12, gear: 'N', fuel: 64, engine: 92, engineOn: true,
        locked: false, seatbelt: false, cruise: false, nitro: 45,
        indicatorLeft: false, indicatorRight: false, lights: false,
      })
      vehicleTimer = setInterval(() => {
        simSpeed = Math.max(0, Math.min(240, simSpeed + (Math.random() * 34 - 12)))
        const gear = simSpeed < 1 ? 'N' : Math.min(6, 1 + Math.floor(simSpeed / 40))
        emitNui('hud:vehicle', {
          speed: Math.round(simSpeed),
          rpm: Math.round(20 + (simSpeed % 40) * 2),
          gear,
          fuel: Math.max(5, 64 - simSpeed / 40),
          indicatorLeft: Math.random() < 0.08,
        })
      }, 300)
    } else {
      clearInterval(vehicleTimer)
      simSpeed = 0
      emitNui('hud:vehicle:exit')
    }
  }
  window.addEventListener('keydown', (event) => {
    if (event.key.toLowerCase() === 'v' && !event.repeat) toggleVehicle()
    if (event.key.toLowerCase() === 'b' && driving) emitNui('hud:seatbelt', true)
    if (event.key.toLowerCase() === 'c' && driving) emitNui('hud:cruise', Math.round(simSpeed))
  })
  toggleVehicle()

  // Vitals: slow decay with occasional damage spikes
  const vitals = { health: 86, armor: 55, food: 71, water: 58, stress: 24, stamina: 100, oxygen: 100 }
  emitNui('hud:status', { ...vitals })
  emitNui('hud:temperature', 24)
  setInterval(() => {
    vitals.food = Math.max(4, vitals.food - 0.8)
    vitals.water = Math.max(4, vitals.water - 1.1)
    vitals.stress = Math.min(100, vitals.stress + (Math.random() < 0.3 ? 4 : 0))
    if (Math.random() < 0.12) vitals.health = Math.max(8, vitals.health - 12)
    else vitals.health = Math.min(100, vitals.health + 1)
    vitals.stamina = 60 + Math.round(Math.random() * 40)
    emitNui('hud:status', { ...vitals })
  }, 2000)
  setTimeout(() => emitNui('hud:bleeding', 1), 6000)
  setTimeout(() => emitNui('hud:bleeding', 0), 16000)

  // Notifications: rotate through every variant; N pushes one on demand
  const toastSamples = [
    { type: 'success', title: 'Payment received', message: 'You received $2,500 from Nova Motors.' },
    { type: 'error', title: 'Transaction failed', message: 'Insufficient funds in your bank account.' },
    { type: 'warning', message: 'Your vehicle is running low on fuel.' },
    { type: 'info', title: 'Job Center', message: 'New delivery routes are available downtown.' },
    { type: 'ems', title: 'Dispatch', message: 'Medical assistance requested at Legion Square.' },
    { type: 'police', title: '10-31', message: 'Vehicle theft reported near Vespucci Beach.' },
    { type: 'admin', title: 'Staff', message: 'Server restart scheduled in 30 minutes.' },
  ]
  let toastId = 0
  let toastIndex = 0
  const pushToast = () => {
    emitNui('hud:notify', { id: ++toastId, duration: 6500, ...toastSamples[toastIndex] })
    toastIndex = (toastIndex + 1) % toastSamples.length
  }
  pushToast()
  setTimeout(pushToast, 900)
  setTimeout(pushToast, 1900)
  setInterval(pushToast, 7000)

  // Progress: P starts a linear bar, O a circular dial, X cancels
  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase()
    if (key === 'n') pushToast()
    if (key === 'p') emitNui('hud:progress:start', { label: 'Repairing engine…', duration: 6000, style: 'linear', canCancel: true })
    if (key === 'o') emitNui('hud:progress:start', { label: 'Lockpicking', duration: 8000, style: 'circular', canCancel: true })
    if (key === 'x') emitNui('hud:progress:cancel')
    if (key === 'r') emitNui('hud:radial', true)
    if (key === 'tab') {
      event.preventDefault()
      emitNui('hud:scoreboard:data', mockPlayers)
      emitNui('hud:scoreboard', true)
    }
    if (key === 'escape') emitNui('hud:scoreboard', false)
    if (key === 's' && event.ctrlKey) {
      event.preventDefault()
      emitNui('hud:settings', true)
    }
    if (key === 'a' && event.ctrlKey) {
      event.preventDefault()
      emitNui('hud:admin', true)
      emitNui('hud:admin:data', {
        x: 215.76, y: -810.12, z: 30.73, heading: 158.4,
        vehicles: 42, peds: 118, objects: 336,
      })
    }
  })

  const mockPlayers = [
    { id: 1, name: 'Kaan Yilmaz', job: 'Staff', gang: null, playtime: 15840, ping: 24, role: 'admin', priority: 1 },
    { id: 12, name: 'Lena Ortiz', job: 'Mechanic', gang: null, playtime: 9421, ping: 48 },
    { id: 23, name: 'Marcus Reed', job: 'Police', gang: null, playtime: 30122, ping: 61 },
    { id: 30, name: 'Diego Vargas', job: 'Unemployed', gang: 'Vagos', playtime: 4880, ping: 95 },
    { id: 45, name: 'Amara Vale', job: 'EMS', gang: null, playtime: 22110, ping: 33 },
    { id: 67, name: 'Nova Chen', job: 'Car Dealer', gang: null, playtime: 7301, ping: 140 },
    { id: 88, name: 'Jax Miller', job: 'Trucker', gang: null, playtime: 1900, ping: 52 },
    { id: 102, name: 'Big Mike Johnson', job: 'Taxi', gang: null, playtime: 12600, ping: 71 },
    { id: 314, name: 'You', job: 'Mechanic', gang: null, playtime: 8402, ping: 42 },
  ]
  setTimeout(() => {
    emitNui('hud:progress:start', { label: 'Repairing engine…', duration: 6000, style: 'linear', canCancel: true })
  }, 1200)
}
