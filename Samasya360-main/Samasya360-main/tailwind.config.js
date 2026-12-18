const ramp = v => Object.fromEntries([50,100,200,300,400,500,600,700,800,900,950].map((k, i) => [k, v.split(' ')[i]]))
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: { extend: { colors: {
    indigo: ramp('#fbf0fa #f6def4 #edbde8 #e08fd6 #cc5cbf #b0379f #922682 #771f6a #5f1c55 #481640 #2e0c29'),
    violet: ramp('#fff3ee #ffe3d6 #ffc4ac #ff9d78 #fb7247 #ee5126 #d63d17 #b02f14 #8c2917 #722516 #3e0f08'),
    blue: ramp('#eefcf9 #d3f6ef #a9ece0 #72dbcc #3ac1b2 #1ea598 #13857c #136a65 #135552 #144744 #042a29'),
  } } },
  plugins: [],
}
