const axes=[-168,-120,-72,-24,24,72,120,168]
const across=['North Quay','Vander','Orchard','Crown','Star Avenue','Belmont','Monroe','Riverside']
const down=['West Quay','Madison','Grand','Lexington','Park','Mercer','Montrose','East Quay']

// Streets are 48 metres apart. Keep the same label around the corner of
// a venue, through its doors and on the adjoining section of pavement.
export function streetTitle({x,y,z},gate,driving=false) {
  if(y>14.4)return ''
  const a=Math.abs
  if(gate && x>178) {
    if(x>198&&z>118)return 'South Point'
    if(x>203&&z>44.5)return 'North Star'
    if(z< -57)return 'Blackwater Bridge'
    if(x>210 && z>21.28 && z<31.48)return 'Vesper Reach'
    if(x>199 && z>=-4 && (z<=36.92||x<211.51&&z<43.75))return 'Lanternfish Market'
    if(x>209)return 'The river pier'
    return 'Rivergate'
  }
  if(a(x+72)<25.3&&z< -171.2)return y< -2.6?'Grand Central · Subway':'Grand Central'
  if(y<4.5&&a(x-24)<21.51&&z>159.1)return 'The Empress'
  if(y<4.5&&a(x-24)<12.03&&z>129.6)return 'Riverside Park'
  if(!driving&&y<3.07) {
    if(a(x-48)<16.83&&a(z+96)<16.67)return 'Jade Dragon'
    if(a(x)<16.57&&a(z+96)<16.79)return 'Morrow & Sons'
    if(a(x-96)<16.73&&a(z+96)<16.71)return 'Argent Exchange'
    if(a(x+48)<13.36&&z>82.73&&z<113.271)return 'South Foundry'
    if(x>=61&&x<=81.41&&a(z-24)<9.212)return 'The Carlton'
  }
  if(x> -33.9&&x< -26.3) {
    if(a(z+48)<14.81)return 'Larkspur'
    if(a(z-96)<15.45)return 'South Foundry'
  }
  if(!driving && y<3.07 && x> -158.6 && x< -111.65 && z>=128.15 && z<159.8)return 'Madison Row'
  if(!driving && y<3.14 && x> -15.94 && x<7.58 && z> -16.13 && z<1.6 &&
    (x> -10 || a(z+8.2)<2.1) && (z> -10.37 || a(x+1)<2.37))return 'Lantern Passage'
  if(y>1.5)return ''
  if(x> -16.18 && x<16.18 && z>46.68 && z<64.06 && (x> -12.94 || z<55.82) &&
    (x<12.95 || a(z-52.86)<4.44) && (z<60.85 || a(x+2)<4.47))return 'Aster Court'
  if(z>31.69&&z<57.8&&x>81.52&&x<105.54&&a(x+z-134.4)<8.6)return 'Mercer Arcade'
  if(z>34.69&&z<54.28&&x> -49.97&&x< -34.58&&Math.hypot(x+35,z-39.31)<15.14)return 'Recital Row'
  if(!driving) {
    if(a(x+96)<13.74 && z> -11.08 && z<17.28)return 'The Herald'
    if(a(x-144)<16.27 && a(z+96)<13.53)return 'Nacre Baths'
    if(a(x+96)<14.7 && a(z+144)<17.68)return 'Winter Garden'
    if(x> -63.3 && x< -32.04 && z>=126.22 && z<141.91)return 'South Foundry'
    if(x>60.7&&x<82.96&&z> -33.5&&z<14.5)return 'The Heron'
    if(a(x)<13 && z< -31.7&&z> -64.4)return x< -5&&a(z+48)<6?'The Ruby':'Brindle Lane'
    if(x>=30.82&&x<61&&z>=-12.9&&z<7.3)return 'Arcadia Books'
    if(a(x-48)<12.55 && z>=7.3 && z<17.53)return 'Vincent’s'
    if(a(x-48)<14 && z>30.4 && z<61.3)return 'The Royale'
    if(a(x+48)<13.02 && z>3.18 && z<17.69)return 'Monarch showroom'
    if(a(x)<12.8 && z>30.53 && z<45.55)return 'Café June'
    if(a(x-15.52)<2.83 && a(z-48)<11.97)return 'Violetta'
    if(a(x+48)<13.2&&z>30.18&&z<36)return 'Recital Row'
    if(a(x+144)<15.5 && a(z-24)<11.54)return 'West Station'
    if(a(x-144)<19.8 && a(z-24)<11.54)return 'East Gate'
    if(a(x+24)<10 && a(z-24)<10.5)return 'Under the El'
    if(x>4.51&&x<16.64&&z>14.09&&z<17.84)return 'The crossing'
    if(a(x)<13&&z>3.15&&z<13.71)return 'Hotel Nocturne'
  }
  const col=Math.min(7,Math.max(0,Math.round((x+168)/48)))
  const row=Math.min(7,Math.max(0,Math.round((z+168)/48)))
  const dx=a(x-axes[col]),dz=a(z-axes[row])
  if(dx<7.68&&dz<7.68&&col>0&&col<7&&row>0&&row<7)
    return (row===4?'Star':across[row])+' & '+down[col]
  return dz<dx?across[row]:down[col]
}
