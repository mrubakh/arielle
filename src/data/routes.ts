import type { LatLng } from '../lib/geo';

export type Story = {
  id: string;
  title: string;
  at: LatLng;
  /** About 15 to 25 seconds spoken. */
  short: string;
  /** About 35 to 50 seconds spoken. */
  long: string;
};

export type Route = {
  id: string;
  name: string;
  area: string;
  blurb: string;
  loop: boolean;
  /** Official distance in meters, shown to runners. */
  officialM: number;
  /** Rotation used when drawing the map so the park stands upright. */
  rotate: number;
  path: LatLng[];
  stories: Story[];
  color: string;
};

const p = (lat: number, lng: number): LatLng => ({ lat, lng });

/** Runners do the Central Park loop counterclockwise: up the East Drive, down the West Drive. */
const fullLoopPath: LatLng[] = [
  p(40.7681, -73.9808), // Columbus Circle, Merchants' Gate
  p(40.7672, -73.9785),
  p(40.7666, -73.976),
  p(40.7664, -73.9742),
  p(40.767, -73.9727), // near Wollman Rink and the Pond
  p(40.769, -73.9712),
  p(40.7712, -73.9699),
  p(40.7732, -73.9688), // 72nd Street
  p(40.7755, -73.9675), // Cat Hill
  p(40.7778, -73.9661),
  p(40.7798, -73.9645), // behind the Met
  p(40.7822, -73.9625),
  p(40.7846, -73.9597), // Engineers' Gate, 90th Street
  p(40.7872, -73.9575),
  p(40.7898, -73.9556),
  p(40.7922, -73.9538),
  p(40.7942, -73.953), // McGown's Pass
  p(40.796, -73.9536),
  p(40.7975, -73.9548), // the top of the park
  p(40.7988, -73.9562), // Harlem Hill
  p(40.7984, -73.958),
  p(40.7966, -73.9598), // Great Hill
  p(40.7944, -73.9612),
  p(40.7918, -73.9631),
  p(40.7893, -73.965),
  p(40.7866, -73.9671),
  p(40.7838, -73.9692), // Seneca Village
  p(40.7808, -73.9716),
  p(40.7782, -73.9734),
  p(40.7757, -73.9752), // Strawberry Fields, 72nd Street
  p(40.7735, -73.9768),
  p(40.7718, -73.978), // Tavern on the Green
  p(40.7698, -73.9795),
  p(40.7681, -73.9808),
];

function ellipse(center: LatLng, rxM: number, ryM: number, rotDeg: number, n: number): LatLng[] {
  const out: LatLng[] = [];
  const th = (rotDeg * Math.PI) / 180;
  const mPerDegLat = 111320;
  const mPerDegLng = 111320 * Math.cos((center.lat * Math.PI) / 180);
  for (let i = 0; i <= n; i++) {
    // Counterclockwise from the south end.
    const t = -Math.PI / 2 + (i / n) * Math.PI * 2;
    const x = rxM * Math.cos(t);
    const y = ryM * Math.sin(t);
    const xr = x * Math.cos(th) - y * Math.sin(th);
    const yr = x * Math.sin(th) + y * Math.cos(th);
    out.push(p(center.lat + yr / mPerDegLat, center.lng + xr / mPerDegLng));
  }
  return out;
}

const reservoirPath = ellipse(p(40.7852, -73.9624), 330, 450, -29, 48);

const heartPath: LatLng[] = [
  p(40.774, -73.9708), // Bethesda Terrace
  p(40.7752, -73.9714),
  p(40.7758, -73.9718), // Bow Bridge
  p(40.7772, -73.9706),
  p(40.7785, -73.9697),
  p(40.7794, -73.9691), // Belvedere Castle
  p(40.7803, -73.9681),
  p(40.7813, -73.9665), // Great Lawn
  p(40.7805, -73.9656),
  p(40.7795, -73.9654), // Cleopatra's Needle
  p(40.7778, -73.9664),
  p(40.7762, -73.9676), // Cat Hill
  p(40.775, -73.9692),
  p(40.774, -73.9708),
];

/** Prospect Park's loop drive, run counterclockwise: down the west side, up the east side. */
const prospectPath: LatLng[] = [
  p(40.6722, -73.9702), // Grand Army Plaza entrance
  p(40.6712, -73.9718),
  p(40.67, -73.9735),
  p(40.6683, -73.9748),
  p(40.6668, -73.9758), // Litchfield Villa
  p(40.665, -73.9764),
  p(40.6632, -73.9768),
  p(40.6613, -73.977), // 15th Street, Bartel-Pritchard Square
  p(40.6595, -73.9757),
  p(40.6573, -73.974),
  p(40.6553, -73.972),
  p(40.6538, -73.9695), // Park Circle end
  p(40.6532, -73.9668),
  p(40.6537, -73.964), // the Peristyle, by the Lake
  p(40.6555, -73.9627),
  p(40.658, -73.9632),
  p(40.6603, -73.9641), // LeFrak Center at Lakeside
  p(40.6628, -73.9641), // Lefferts Historic House
  p(40.6648, -73.9648), // Battle Pass and the Zoo
  p(40.6672, -73.9658),
  p(40.6692, -73.9668),
  p(40.671, -73.9683),
  p(40.6722, -73.9702),
];

/** The Hudson River Greenway, north from the Battery to the Intrepid. */
const greenwayPath: LatLng[] = [
  p(40.7046, -74.0183), // Pier A
  p(40.7068, -74.0184),
  p(40.7095, -74.018), // South Cove
  p(40.7128, -74.0172), // North Cove
  p(40.7165, -74.0158), // Rockefeller Park
  p(40.72, -74.0136), // Pier 25
  p(40.7245, -74.0125),
  p(40.7292, -74.0118), // Pier 40
  p(40.7337, -74.0111), // Christopher Street Pier
  p(40.738, -74.0104),
  p(40.7418, -74.0101), // Little Island, old Pier 54
  p(40.7462, -74.0088), // Chelsea Piers
  p(40.7505, -74.0077),
  p(40.755, -74.0068),
  p(40.7598, -74.0038),
  p(40.7645, -73.9996), // Intrepid, Pier 86
];

/** The New York City Marathon, Staten Island to Central Park. Drawn simply; distances use the official 26.2 miles. */
const marathonPath: LatLng[] = [
  p(40.602, -74.059), // Fort Wadsworth start
  p(40.6066, -74.0447), // Verrazzano-Narrows Bridge
  p(40.6106, -74.033),
  p(40.6168, -74.0305), // 92nd Street onto Fourth Avenue
  p(40.6225, -74.028),
  p(40.6355, -74.02),
  p(40.653, -74.006),
  p(40.6705, -73.989),
  p(40.6835, -73.9785), // Atlantic Avenue
  p(40.687, -73.975), // Lafayette Avenue
  p(40.6886, -73.954), // Bedford Avenue
  p(40.6945, -73.9555),
  p(40.7005, -73.956),
  p(40.7105, -73.962), // Williamsburg
  p(40.7185, -73.957),
  p(40.7245, -73.952),
  p(40.7302, -73.9545), // Greenpoint
  p(40.7315, -73.951),
  p(40.738, -73.9515),
  p(40.741, -73.9525), // Pulaski Bridge, halfway
  p(40.7445, -73.951), // Long Island City
  p(40.7465, -73.9495),
  p(40.748, -73.944),
  p(40.75, -73.941),
  p(40.7515, -73.9395),
  p(40.755, -73.948), // Queensboro Bridge
  p(40.757, -73.9535),
  p(40.759, -73.9585),
  p(40.7598, -73.9593), // First Avenue
  p(40.7683, -73.9537),
  p(40.784, -73.9435),
  p(40.7932, -73.9375),
  p(40.8, -73.93), // Willis Avenue Bridge
  p(40.805, -73.926), // the Bronx
  p(40.809, -73.927),
  p(40.8135, -73.9295),
  p(40.815, -73.9345), // Madison Avenue Bridge
  p(40.8125, -73.9385),
  p(40.8063, -73.943), // Harlem, Marcus Garvey Park
  p(40.7966, -73.9495),
  p(40.784, -73.958), // Fifth Avenue at 90th Street
  p(40.7822, -73.9625),
  p(40.7798, -73.9645),
  p(40.7778, -73.9661),
  p(40.7755, -73.9675),
  p(40.7732, -73.9688),
  p(40.7712, -73.9699),
  p(40.769, -73.9712),
  p(40.7645, -73.973), // Central Park South
  p(40.766, -73.9765),
  p(40.7672, -73.9795),
  p(40.7681, -73.9808), // Columbus Circle
  p(40.7698, -73.9795),
  p(40.7718, -73.978), // the finish, by Tavern on the Green
];

export const ROUTES: Route[] = [
  {
    id: 'full-loop',
    name: 'The Full Loop',
    area: 'Central Park, New York',
    blurb: 'The classic 6-mile loop, counterclockwise, with 12 stories from a sheep barn to the first New York City Marathon.',
    loop: true,
    officialM: 9817,
    rotate: 29,
    color: '#F2A93B',
    path: fullLoopPath,
    stories: [
      {
        id: 'greensward',
        title: 'The Greensward Plan',
        at: p(40.7683, -73.9806),
        short:
          "Quick question. What do you do with eight hundred acres of swamp, rocks, and pig farms? In 1858, two guys named Frederick Law Olmsted and Calvert Vaux had an answer, and they won a city contest with it. They called it Greensward. Then crews spent years blasting rock and hauling in millions of cartloads of dirt. So that hill you're about to run up? Built on purpose. That lake? Dug by hand. Nearly everything wild in here is fake. It's the best fake in New York.",
        long:
          "Quick question. What do you do with eight hundred acres of swamp, rocks, and pig farms? In 1858, two guys named Frederick Law Olmsted and Calvert Vaux had an answer, and they won a city contest with it. They called it Greensward. Then crews spent years blasting rock and hauling in millions of cartloads of dirt. So that hill you're about to run up? Built on purpose. That lake? Dug by hand. Nearly everything wild in here is fake. It's the best fake in New York.",
      },
      {
        id: 'wollman',
        title: 'The Pond and Gapstow Bridge',
        at: p(40.767, -73.9727),
        short:
          "See that stone bridge over the pond? That's Gapstow Bridge, one of the most photographed spots in the whole park. And here's the twist: it's the sequel. The first bridge was wood and iron, and it wore out. This stone one went up in 1896. Now look behind it, at those fancy hotels along Central Park South. That exact view has been in about every New York movie you've ever seen. So go ahead. Look famous as you run past.",
        long:
          "See that stone bridge over the pond? That's Gapstow Bridge, one of the most photographed spots in the whole park. And here's the twist: it's the sequel. The first bridge was wood and iron, and it wore out. This stone one went up in 1896. Now look behind it, at those fancy hotels along Central Park South. That exact view has been in about every New York movie you've ever seen. So go ahead. Look famous as you run past.",
      },
      {
        id: 'cat-hill',
        title: 'Cat Hill',
        at: p(40.7755, -73.9675),
        short:
          "Don't look now, but something's been watching you. Up on the rocks, crouched low, there's a panther. Bronze, thankfully. A sculptor named Edward Kemeys put it there in 1883, half hidden on purpose, so it would give people a jolt. More than a hundred and forty years later, it still gets them. That's why every runner in the city calls this Cat Hill. So drive your arms. The cat's not chasing you. But pretend it is.",
        long:
          "Don't look now, but something's been watching you. Up on the rocks, crouched low, there's a panther. Bronze, thankfully. A sculptor named Edward Kemeys put it there in 1883, half hidden on purpose, so it would give people a jolt. More than a hundred and forty years later, it still gets them. That's why every runner in the city calls this Cat Hill. So drive your arms. The cat's not chasing you. But pretend it is.",
      },
      {
        id: 'cleopatra',
        title: "Cleopatra's Needle",
        at: p(40.7797, -73.9651),
        short:
          "Somewhere behind the Met is the oldest thing in New York. Older than the city. Older than the country. Older than Cleopatra, actually, so the name Cleopatra's Needle is a total lie. It's an Egyptian obelisk, carved around 1450 BC. Egypt gave it to the United States, and in 1881 it crossed the Atlantic. Then someone had to move a couple hundred tons of granite across Manhattan. Their plan? Roll it on cannonballs. It took months. So whatever your run feels like today, it's easier than that.",
        long:
          "Somewhere behind the Met is the oldest thing in New York. Older than the city. Older than the country. Older than Cleopatra, actually, so the name Cleopatra's Needle is a total lie. It's an Egyptian obelisk, carved around 1450 BC. Egypt gave it to the United States, and in 1881 it crossed the Atlantic. Then someone had to move a couple hundred tons of granite across Manhattan. Their plan? Roll it on cannonballs. It took months. So whatever your run feels like today, it's easier than that.",
      },
      {
        id: 'lebow',
        title: "Engineers' Gate and Fred Lebow",
        at: p(40.7846, -73.9597),
        short:
          "The first New York City Marathon cost one dollar to enter. It was 1970, it was laps of this park, and 127 people showed up. Only 55 finished. The guy who organized it, Fred Lebow, handed out old bowling trophies as prizes. Twenty-two years later, after a brain cancer diagnosis, he finally ran his own race, with nine-time champion Grete Waitz beside him the whole way. That's him in bronze near the gate, still checking his watch. Go on. Give him a split worth timing.",
        long:
          "The first New York City Marathon cost one dollar to enter. It was 1970, it was laps of this park, and 127 people showed up. Only 55 finished. The guy who organized it, Fred Lebow, handed out old bowling trophies as prizes. Twenty-two years later, after a brain cancer diagnosis, he finally ran his own race, with nine-time champion Grete Waitz beside him the whole way. That's him in bronze near the gate, still checking his watch. Go on. Give him a split worth timing.",
      },
      {
        id: 'mcgowns',
        title: "McGown's Pass",
        at: p(40.7942, -73.953),
        short:
          "Picture this hill covered in redcoats. During the Revolution, British and Hessian troops camped right up here. Then, in 1814, the city panicked that the British were coming back, and volunteers from all over New York grabbed shovels and rushed up here to build forts. They dug, and dug, and dug. And then? The British never showed up. Not one shot. So if your legs feel like they're working hard on this hill for no reason, you're carrying on a proud local tradition.",
        long:
          "Picture this hill covered in redcoats. During the Revolution, British and Hessian troops camped right up here. Then, in 1814, the city panicked that the British were coming back, and volunteers from all over New York grabbed shovels and rushed up here to build forts. They dug, and dug, and dug. And then? The British never showed up. Not one shot. So if your legs feel like they're working hard on this hill for no reason, you're carrying on a proud local tradition.",
      },
      {
        id: 'conservatory',
        title: 'Conservatory Garden and the Meer',
        at: p(40.796, -73.9536),
        short:
          "Here's a secret most runners blow right past. Tucked off to the side, behind tall iron gates, there's a hidden formal garden. Six acres of fountains and flowers. And those gates? They used to guard a Vanderbilt mansion on Fifth Avenue. The richest family in America, and now their front gate lets anybody in for free. Just north is the Harlem Meer. Meer is Dutch for lake. So, technically, it's called the Harlem Lake Lake. Nobody tell them.",
        long:
          "Here's a secret most runners blow right past. Tucked off to the side, behind tall iron gates, there's a hidden formal garden. Six acres of fountains and flowers. And those gates? They used to guard a Vanderbilt mansion on Fifth Avenue. The richest family in America, and now their front gate lets anybody in for free. Just north is the Harlem Meer. Meer is Dutch for lake. So, technically, it's called the Harlem Lake Lake. Nobody tell them.",
      },
      {
        id: 'harlem-hill',
        title: 'Harlem Hill and the first marathon',
        at: p(40.7988, -73.9562),
        short:
          "Feel that? That's Harlem Hill, and it's mean. Now imagine running it over and over. In 1970 the very first New York City Marathon was just laps of this park. 127 people paid one dollar to enter, and only 55 finished. The winner, a firefighter named Gary Muhrcke, kept charging up this hill while people walking their dogs wondered what on earth was going on. Today, more than fifty thousand people finish that race. And it all started right here. Short steps. You've got this.",
        long:
          "Feel that? That's Harlem Hill, and it's mean. Now imagine running it over and over. In 1970 the very first New York City Marathon was just laps of this park. 127 people paid one dollar to enter, and only 55 finished. The winner, a firefighter named Gary Muhrcke, kept charging up this hill while people walking their dogs wondered what on earth was going on. Today, more than fifty thousand people finish that race. And it all started right here. Short steps. You've got this.",
      },
      {
        id: 'blockhouse',
        title: 'The Blockhouse',
        at: p(40.7966, -73.9598),
        short:
          "Somewhere up in those woods, there's a tiny stone fort. It's the oldest building in Central Park, built in 1814 to guard the city from the British. Here's the funny part. It's older than the park by more than forty years, and nobody ever fired a single shot from it. Olmsted and Vaux could have knocked it down. Instead, they kept it as a ruin, hidden in the trees, like a secret level in a video game. Go find it someday when you're not in a hurry.",
        long:
          "Somewhere up in those woods, there's a tiny stone fort. It's the oldest building in Central Park, built in 1814 to guard the city from the British. Here's the funny part. It's older than the park by more than forty years, and nobody ever fired a single shot from it. Olmsted and Vaux could have knocked it down. Instead, they kept it as a ruin, hidden in the trees, like a secret level in a video game. Go find it someday when you're not in a hurry.",
      },
      {
        id: 'seneca',
        title: 'Seneca Village',
        at: p(40.7838, -73.9692),
        short:
          "Here's something most people running past have no idea about. Right around here, a whole neighborhood used to stand. It was called Seneca Village. Starting in 1825, it was one of the first places in New York where Black families could own land, and owning land meant Black men here could vote. By the 1850s it had a few hundred people, churches, and a school. Then the city decided it wanted a park. In 1857, everyone was forced out, and the village came down. The grass you're running past was their front yards.",
        long:
          "Here's something most people running past have no idea about. Right around here, a whole neighborhood used to stand. It was called Seneca Village. Starting in 1825, it was one of the first places in New York where Black families could own land, and owning land meant Black men here could vote. By the 1850s it had a few hundred people, churches, and a school. Then the city decided it wanted a park. In 1857, everyone was forced out, and the village came down. The grass you're running past was their front yards.",
      },
      {
        id: 'strawberry',
        title: 'Strawberry Fields',
        at: p(40.7757, -73.9752),
        short:
          "That quiet garden coming up is Strawberry Fields. John Lennon lived right across the street, in the Dakota, that spooky, castle-looking building, and he walked in this part of the park all the time. After he died, Yoko Ono helped turn this corner into a memorial, and it opened in 1985. In the middle there's a round mosaic with one word on it: Imagine. Almost any day you come by, someone's playing a Beatles song next to it. Usually a little off-key. It's perfect.",
        long:
          "That quiet garden coming up is Strawberry Fields. John Lennon lived right across the street, in the Dakota, that spooky, castle-looking building, and he walked in this part of the park all the time. After he died, Yoko Ono helped turn this corner into a memorial, and it opened in 1985. In the middle there's a round mosaic with one word on it: Imagine. Almost any day you come by, someone's playing a Beatles song next to it. Usually a little off-key. It's perfect.",
      },
      {
        id: 'tavern',
        title: 'The sheep of Sheep Meadow',
        at: p(40.7718, -73.978),
        short:
          "Tavern on the Green is one of the fanciest restaurants in New York. It's also, technically, a barn. It was built in 1870 for an actual flock of sheep. Every morning a shepherd walked them across the road to graze on Sheep Meadow. That's how the park mowed its lawn. The sheep had the run of the place until 1934, when they got shipped out and the barn started serving dinner instead. So if you ever eat there, just know: you're sitting where the sheep used to sleep.",
        long:
          "Tavern on the Green is one of the fanciest restaurants in New York. It's also, technically, a barn. It was built in 1870 for an actual flock of sheep. Every morning a shepherd walked them across the road to graze on Sheep Meadow. That's how the park mowed its lawn. The sheep had the run of the place until 1934, when they got shipped out and the barn started serving dinner instead. So if you ever eat there, just know: you're sitting where the sheep used to sleep.",
      },
    ],
  },
  {
    id: 'reservoir',
    name: 'The Reservoir',
    area: 'Central Park, New York',
    blurb: 'A soft 1.58-mile track around the water, with five stories about the city’s thirst and the people who ran here.',
    loop: true,
    officialM: 2543,
    rotate: 29,
    color: '#7FB08A',
    path: reservoirPath,
    stories: [
      {
        id: 'res-water',
        title: 'A billion gallons',
        at: reservoirPath[1],
        short:
          "You're running around a billion gallons of water that nobody drinks. This reservoir was finished in 1862 to store water that traveled more than forty miles from the Croton River, back when New York was desperate for clean water after deadly cholera outbreaks. It was retired in 1993, but the water stayed. So now it's basically the city's biggest, most beautiful, totally useless bathtub. And runners have been circling it like sharks ever since.",
        long:
          "You're running around a billion gallons of water that nobody drinks. This reservoir was finished in 1862 to store water that traveled more than forty miles from the Croton River, back when New York was desperate for clean water after deadly cholera outbreaks. It was retired in 1993, but the water stayed. So now it's basically the city's biggest, most beautiful, totally useless bathtub. And runners have been circling it like sharks ever since.",
      },
      {
        id: 'res-jackie',
        title: 'Jacqueline Kennedy Onassis',
        at: reservoirPath[13],
        short:
          "If you'd run this track early in the morning back in the day, you might have passed a former First Lady. Jacqueline Kennedy Onassis lived a few blocks away on Fifth Avenue, and she jogged right here. She also helped save Grand Central Terminal from being torn down, which is a pretty good side project. After she died in 1994, the city named this reservoir after her. So, yes. You are currently running laps around Jackie O.",
        long:
          "If you'd run this track early in the morning back in the day, you might have passed a former First Lady. Jacqueline Kennedy Onassis lived a few blocks away on Fifth Avenue, and she jogged right here. She also helped save Grand Central Terminal from being torn down, which is a pretty good side project. After she died in 1994, the city named this reservoir after her. So, yes. You are currently running laps around Jackie O.",
      },
      {
        id: 'res-lebow',
        title: "Engineers' Gate",
        at: reservoirPath[18],
        short:
          "Just east of here's Engineers' Gate, the starting line for many New York Road Runners races, and a statue of marathon founder Fred Lebow checking his watch.",
        long:
          "Just east of the track is Engineers' Gate at 90th Street. It's the starting line for many New York Road Runners races, and home to a bronze statue of Fred Lebow, who founded the New York City Marathon. He's checking his watch, so check yours. How is your pace?",
      },
      {
        id: 'res-north',
        title: 'The North Gatehouse',
        at: reservoirPath[25],
        short:
          "Those stone buildings by the water look like tiny castles. They're not. Inside, workers used to crank giant valves to send water out to the city. Not glamorous. But here's the payoff. From the north end, turn and look south. The whole Midtown skyline lines up over the water. It's one of the best views in New York, and the only way to get it is to be right here, running. So take a second and look. You've earned it.",
        long:
          "Those stone buildings by the water look like tiny castles. They're not. Inside, workers used to crank giant valves to send water out to the city. Not glamorous. But here's the payoff. From the north end, turn and look south. The whole Midtown skyline lines up over the water. It's one of the best views in New York, and the only way to get it is to be right here, running. So take a second and look. You've earned it.",
      },
      {
        id: 'res-bridle',
        title: 'The bridle path',
        at: reservoirPath[38],
        short:
          "See that dirt path below you? That's the bridle path, built for horses, and it winds for about four and a half miles. Back in the day, rich New Yorkers trotted around here to see and be seen. The horses are mostly gone now, but the dirt stayed, and runners figured out it's some of the softest ground in Manhattan. So if your knees are filing a complaint, hop down there. They'll thank you.",
        long:
          "See that dirt path below you? That's the bridle path, built for horses, and it winds for about four and a half miles. Back in the day, rich New Yorkers trotted around here to see and be seen. The horses are mostly gone now, but the dirt stayed, and runners figured out it's some of the softest ground in Manhattan. So if your knees are filing a complaint, hop down there. They'll thank you.",
      },
    ],
  },
  {
    id: 'heart',
    name: 'Heart of the Park',
    area: 'Central Park, New York',
    blurb: 'A short, 1.2-mile loop through the middle of the park: an angel, a castle, a lawn and a lost reservoir.',
    loop: true,
    officialM: 2000,
    rotate: 29,
    color: '#E28B6A',
    path: heartPath,
    stories: [
      {
        id: 'heart-bethesda',
        title: 'The Angel of the Waters',
        at: p(40.774, -73.9708),
        short:
          "The angel on top of that fountain is a bit of a trailblazer. She's the Angel of the Waters, from 1873, and her sculptor, Emma Stebbins, was the first woman ever hired to make a major public artwork in New York. The angel is basically a thank-you note for clean water, celebrating the aqueduct that finally gave the city something safe to drink. And under the terrace, the ceiling is covered in thousands of colorful tiles. Most people walk right past them. Now you won't.",
        long:
          "The angel on top of that fountain is a bit of a trailblazer. She's the Angel of the Waters, from 1873, and her sculptor, Emma Stebbins, was the first woman ever hired to make a major public artwork in New York. The angel is basically a thank-you note for clean water, celebrating the aqueduct that finally gave the city something safe to drink. And under the terrace, the ceiling is covered in thousands of colorful tiles. Most people walk right past them. Now you won't.",
      },
      {
        id: 'heart-bow',
        title: 'Bow Bridge',
        at: p(40.7758, -73.9718),
        short:
          "This is Bow Bridge, and it's been in more movies than most actors. It's cast iron, from 1862, and it's named for its curve, like the bow of a violin. It's also where a ridiculous number of people get engaged. So, quick check: if someone in front of you is down on one knee, maybe swing wide. On the far side is the Ramble, a deliberately wild maze of woods where it's surprisingly easy to get lost. Even for New Yorkers.",
        long:
          "This is Bow Bridge, and it's been in more movies than most actors. It's cast iron, from 1862, and it's named for its curve, like the bow of a violin. It's also where a ridiculous number of people get engaged. So, quick check: if someone in front of you is down on one knee, maybe swing wide. On the far side is the Ramble, a deliberately wild maze of woods where it's surprisingly easy to get lost. Even for New Yorkers.",
      },
      {
        id: 'heart-belvedere',
        title: 'Belvedere Castle',
        at: p(40.7794, -73.9691),
        short:
          "There's a castle up on those rocks, and it was built for no reason. Seriously. Calvert Vaux designed Belvedere Castle just to be a lookout. Belvedere means beautiful view. But in 1919 it got a real job: weather station. So when the news says it's ninety degrees in Central Park, those readings come from right around here. Next time your run is brutally hot, you know exactly who to blame.",
        long:
          "There's a castle up on those rocks, and it was built for no reason. Seriously. Calvert Vaux designed Belvedere Castle just to be a lookout. Belvedere means beautiful view. But in 1919 it got a real job: weather station. So when the news says it's ninety degrees in Central Park, those readings come from right around here. Next time your run is brutally hot, you know exactly who to blame.",
      },
      {
        id: 'heart-lawn',
        title: 'The Great Lawn',
        at: p(40.7813, -73.9665),
        short:
          "Here's a weird one. This giant lawn used to be a lake. A whole reservoir sat right here until the city drained it in the 1930s and filled it in. Then, in 1981, about half a million people packed onto it for a free Simon and Garfunkel reunion concert. Half a million people. That's more than live in most American cities, all sitting on top of an old reservoir, listening to two guys and a guitar.",
        long:
          "Here's a weird one. This giant lawn used to be a lake. A whole reservoir sat right here until the city drained it in the 1930s and filled it in. Then, in 1981, about half a million people packed onto it for a free Simon and Garfunkel reunion concert. Half a million people. That's more than live in most American cities, all sitting on top of an old reservoir, listening to two guys and a guitar.",
      },
      {
        id: 'heart-needle',
        title: "Cleopatra's Needle",
        at: p(40.7795, -73.9654),
        short:
          "Cleopatra's Needle is about 3,500 years old, the oldest outdoor monument in New York. It was carved for the pharaoh Thutmose the Third and arrived here in 1881.",
        long:
          "This obelisk is Cleopatra's Needle, and it's about 3,500 years old. It was carved in Egypt for the pharaoh Thutmose the Third, more than a thousand years before Cleopatra was born. It came to New York in 1881. Moving it took months: it was shipped across the ocean, rolled through the streets on cannonballs, and lifted into place right here. Look for the bronze crabs at its base.",
      },
      {
        id: 'heart-cat',
        title: 'Still Hunt',
        at: p(40.7762, -73.9676),
        short:
          'Look up at the rocks for Still Hunt, a bronze panther by Edward Kemeys from 1883, crouched above the drive and ready to pounce.',
        long:
          'Look up at the rocks for a bronze panther, ready to pounce. It’s called Still Hunt, made by Edward Kemeys and placed here in 1883. He set it low and half hidden among the rocks so it would surprise people. That’s why this stretch is known as Cat Hill. One more turn and you’re back at Bethesda.',
      },
    ],
  },
  {
    id: 'prospect',
    name: 'The Prospect Park Loop',
    area: 'Prospect Park, Brooklyn',
    blurb: 'The 3.35-mile loop drive, counterclockwise, with seven stories from a Civil War arch to a Revolutionary War battle.',
    loop: true,
    officialM: 5391,
    rotate: 0,
    color: '#9B8CE0',
    path: prospectPath,
    stories: [
      {
        id: 'pp-arch',
        title: 'The second masterpiece',
        at: prospectPath[0],
        short:
          "Here's a little Brooklyn gossip. After Olmsted and Vaux finished Central Park, Brooklyn, which was still its own city back then, hired them to do it again. And a lot of people think the sequel is better. Fewer roads cutting through, more room to breathe. Don't tell Manhattan. That giant arch at Grand Army Plaza honors the Union soldiers and sailors of the Civil War, and its architect, John Duncan, also designed Grant's Tomb. So if you're keeping score, that's one man, two very serious monuments.",
        long:
          "Here's a little Brooklyn gossip. After Olmsted and Vaux finished Central Park, Brooklyn, which was still its own city back then, hired them to do it again. And a lot of people think the sequel is better. Fewer roads cutting through, more room to breathe. Don't tell Manhattan. That giant arch at Grand Army Plaza honors the Union soldiers and sailors of the Civil War, and its architect, John Duncan, also designed Grant's Tomb. So if you're keeping score, that's one man, two very serious monuments.",
      },
      {
        id: 'pp-meadow',
        title: 'The Long Meadow',
        at: prospectPath[2],
        short:
          "That huge lawn is the Long Meadow, about ninety acres, almost a mile long. And it's playing a trick on you. Olmsted and Vaux shaped it so you can never quite see the far end, which makes it feel even bigger than it is. Sneaky. For years, a flock of sheep did the mowing, with a real shepherd watching over them. Now the sheep are gone and it belongs to dogs, frisbees, and half of Brooklyn on a summer Saturday.",
        long:
          "That huge lawn is the Long Meadow, about ninety acres, almost a mile long. And it's playing a trick on you. Olmsted and Vaux shaped it so you can never quite see the far end, which makes it feel even bigger than it is. Sneaky. For years, a flock of sheep did the mowing, with a real shepherd watching over them. Now the sheep are gone and it belongs to dogs, frisbees, and half of Brooklyn on a summer Saturday.",
      },
      {
        id: 'pp-litchfield',
        title: 'Litchfield Villa',
        at: prospectPath[4],
        short:
          "See the fancy house with the towers up the slope? That's Litchfield Villa, from 1857. A railroad and real estate guy named Edwin Litchfield owned a lot of this land, and he built himself an Italian-style country mansion. Then the city decided it wanted a park, and bought the land right out from under him. The house survived, though. Today it's the Brooklyn headquarters of the Parks Department. So the people who mow the Long Meadow get to commute to a mansion.",
        long:
          "See the fancy house with the towers up the slope? That's Litchfield Villa, from 1857. A railroad and real estate guy named Edwin Litchfield owned a lot of this land, and he built himself an Italian-style country mansion. Then the city decided it wanted a park, and bought the land right out from under him. The house survived, though. Today it's the Brooklyn headquarters of the Parks Department. So the people who mow the Long Meadow get to commute to a mansion.",
      },
      {
        id: 'pp-lake',
        title: 'The Lake and the Peristyle',
        at: prospectPath[13],
        short:
          "Everything about this lake is fake, in the best way. It's about sixty acres, and every bit of it was dug by hand. It's also the only lake in all of Brooklyn. By the shore there's a shelter ringed with tall columns, the Peristyle, designed by the same firm that built the old Penn Station. Basically, it's a very elegant place to get out of the sun. This flat stretch is the perfect spot to settle into your pace.",
        long:
          "Everything about this lake is fake, in the best way. It's about sixty acres, and every bit of it was dug by hand. It's also the only lake in all of Brooklyn. By the shore there's a shelter ringed with tall columns, the Peristyle, designed by the same firm that built the old Penn Station. Basically, it's a very elegant place to get out of the sun. This flat stretch is the perfect spot to settle into your pace.",
      },
      {
        id: 'pp-lefferts',
        title: 'Lefferts Historic House',
        at: prospectPath[17],
        short:
          "That old Dutch farmhouse over there has a wild past. The Lefferts family farmed in Flatbush for generations. During the Revolution, their first house got burned down, so they built this one in the 1780s. Then, in 1918, the city wanted to tear it down. So the family gave it away, and it was moved into the park to save it. A whole house, relocated. Now it's a little museum where kids can try farm life in old Brooklyn. Churning butter is harder than running. Probably.",
        long:
          "That old Dutch farmhouse over there has a wild past. The Lefferts family farmed in Flatbush for generations. During the Revolution, their first house got burned down, so they built this one in the 1780s. Then, in 1918, the city wanted to tear it down. So the family gave it away, and it was moved into the park to save it. A whole house, relocated. Now it's a little museum where kids can try farm life in old Brooklyn. Churning butter is harder than running. Probably.",
      },
      {
        id: 'pp-battle',
        title: 'Battle Pass',
        at: prospectPath[18],
        short:
          "August 1776. You're George Washington, and the biggest battle of the whole Revolution is about to happen right here. Your army holds this ridge. Your soldiers chop down a huge oak tree to block this exact road. Feeling good? Bad news. That night, the British march all the way around the far end of the ridge and hit you from behind. The Americans lost badly. But a few nights later, they escaped across the East River, hidden by fog. So the war kept going, and so should you.",
        long:
          "August 1776. You're George Washington, and the biggest battle of the whole Revolution is about to happen right here. Your army holds this ridge. Your soldiers chop down a huge oak tree to block this exact road. Feeling good? Bad news. That night, the British march all the way around the far end of the ridge and hit you from behind. The Americans lost badly. But a few nights later, they escaped across the East River, hidden by fog. So the war kept going, and so should you.",
      },
      {
        id: 'pp-hill',
        title: 'The hill home',
        at: prospectPath[20],
        short:
          "Okay. This is the hill. Every runner in Brooklyn knows it, and every runner in Brooklyn has complained about it. It climbs almost all the way back to Grand Army Plaza. The Brooklyn Half Marathon has started near here for years, and thousands of people meet this hill early, while they still think they're fresh. Short stride. Stand tall. Let your arms do some of the work. The arch will show up sooner than you think.",
        long:
          "Okay. This is the hill. Every runner in Brooklyn knows it, and every runner in Brooklyn has complained about it. It climbs almost all the way back to Grand Army Plaza. The Brooklyn Half Marathon has started near here for years, and thousands of people meet this hill early, while they still think they're fresh. Short stride. Stand tall. Let your arms do some of the work. The arch will show up sooner than you think.",
      },
    ],
  },
  {
    id: 'greenway',
    name: 'The Hudson River Greenway',
    area: 'West Side, Manhattan',
    blurb: 'A flat 4.3 miles north along the river, from the Battery to the Intrepid, with seven stories about ships, landfill and a highway that fell down.',
    loop: false,
    officialM: 7000,
    rotate: 0,
    color: '#5FA8D3',
    path: greenwayPath,
    stories: [
      {
        id: 'gw-pier-a',
        title: 'Pier A',
        at: greenwayPath[0],
        short:
          "That old pier with the clock tower is Pier A, one of the oldest piers left in Manhattan. It was built in the 1880s for the harbor police, and later it housed the fire department's boats. In 1919, the clock tower was dedicated to the soldiers of World War One, one of the first memorials like that in the country. Before you head north, look out past the water. Yep. That's the Statue of Liberty. Not a bad backdrop for a run.",
        long:
          "That old pier with the clock tower is Pier A, one of the oldest piers left in Manhattan. It was built in the 1880s for the harbor police, and later it housed the fire department's boats. In 1919, the clock tower was dedicated to the soldiers of World War One, one of the first memorials like that in the country. Before you head north, look out past the water. Yep. That's the Statue of Liberty. Not a bad backdrop for a run.",
      },
      {
        id: 'gw-landfill',
        title: 'A neighborhood made of dirt',
        at: greenwayPath[3],
        short:
          "Here's a fun one. Everything on your right used to be river. In the late 1960s, crews dug the foundations for the original World Trade Center and had to put more than a million cubic yards of dirt and rock somewhere. So they dumped a lot of it right here, in the Hudson. Today, about ninety acres of apartments, parks, and marinas sit on top of it. It's called Battery Park City, and it's basically a whole neighborhood made out of leftovers.",
        long:
          "Here's a fun one. Everything on your right used to be river. In the late 1960s, crews dug the foundations for the original World Trade Center and had to put more than a million cubic yards of dirt and rock somewhere. So they dumped a lot of it right here, in the Hudson. Today, about ninety acres of apartments, parks, and marinas sit on top of it. It's called Battery Park City, and it's basically a whole neighborhood made out of leftovers.",
      },
      {
        id: 'gw-highway',
        title: 'The highway that fell down',
        at: greenwayPath[6],
        short:
          "The road next to you has a dramatic past. For decades, an elevated highway ran along here, high above the piers. Then, in 1973, a section near Gansevoort Street collapsed under a dump truck. Yes, really. The whole highway got shut down. A plan called Westway would have buried a new one under landfill, but people fought it in court for years, and it died in 1985. So instead of a highway, they built a park. The path you're on is the winner of a very long argument.",
        long:
          "The road next to you has a dramatic past. For decades, an elevated highway ran along here, high above the piers. Then, in 1973, a section near Gansevoort Street collapsed under a dump truck. Yes, really. The whole highway got shut down. A plan called Westway would have buried a new one under landfill, but people fought it in court for years, and it died in 1985. So instead of a highway, they built a park. The path you're on is the winner of a very long argument.",
      },
      {
        id: 'gw-pier40',
        title: 'Pier 40',
        at: greenwayPath[7],
        short:
          "That giant square building on the water is Pier 40. It opened in the early sixties as a fancy terminal for ocean liners. Perfect timing, right? Except jet planes showed up at almost the same moment and stole all the passengers. Within a couple of decades, the ships were gone. So what do you do with a huge, empty ship terminal? You fill it with cars. It's mostly a parking garage now, with soccer fields in the middle and on the roof. Kids play ball over the river.",
        long:
          "That giant square building on the water is Pier 40. It opened in the early sixties as a fancy terminal for ocean liners. Perfect timing, right? Except jet planes showed up at almost the same moment and stole all the passengers. Within a couple of decades, the ships were gone. So what do you do with a huge, empty ship terminal? You fill it with cars. It's mostly a parking garage now, with soccer fields in the middle and on the roof. Kids play ball over the river.",
      },
      {
        id: 'gw-pier54',
        title: 'The Titanic survivors',
        at: greenwayPath[10],
        short:
          "Look for the floating garden on those tulip-shaped columns. That's Little Island, and it stands where Pier 54 used to be. On a rainy night in April 1912, a ship called the Carpathia docked right here, carrying about seven hundred survivors of the Titanic. Crowds waited in total silence. And three years later, the Lusitania left from this same pier on her final voyage. Today the only piece left of the old pier is its rusty steel entrance arch, just inland. Look for it.",
        long:
          "Look for the floating garden on those tulip-shaped columns. That's Little Island, and it stands where Pier 54 used to be. On a rainy night in April 1912, a ship called the Carpathia docked right here, carrying about seven hundred survivors of the Titanic. Crowds waited in total silence. And three years later, the Lusitania left from this same pier on her final voyage. Today the only piece left of the old pier is its rusty steel entrance arch, just inland. Look for it.",
      },
      {
        id: 'gw-chelsea',
        title: 'Chelsea Piers',
        at: greenwayPath[11],
        short:
          "This long row of buildings is Chelsea Piers. It was finished in 1910 for the biggest ocean liners in the world. And the most famous ship that was supposed to dock here? The Titanic. She never made it. As ships got even bigger, they moved north to longer piers, and these slowly fell apart. Now it's a giant sports complex, with ice rinks, a golf driving range, and climbing walls. So where people once waited for their luggage, they now wait for their turn on the ice.",
        long:
          "This long row of buildings is Chelsea Piers. It was finished in 1910 for the biggest ocean liners in the world. And the most famous ship that was supposed to dock here? The Titanic. She never made it. As ships got even bigger, they moved north to longer piers, and these slowly fell apart. Now it's a giant sports complex, with ice rinks, a golf driving range, and climbing walls. So where people once waited for their luggage, they now wait for their turn on the ice.",
      },
      {
        id: 'gw-intrepid',
        title: 'The Intrepid',
        at: greenwayPath[15],
        short:
          "That enormous gray ship is the Intrepid, an aircraft carrier from 1943. She survived kamikaze attacks in the Pacific. Then, in the 1960s, she got a new job: fishing astronauts out of the ocean after their space flights. Since 1982, she's been a museum, with fighter jets on her deck and the space shuttle Enterprise parked up top. So, yes, there's a space shuttle on a warship on the Hudson. Just a normal day in New York.",
        long:
          "That enormous gray ship is the Intrepid, an aircraft carrier from 1943. She survived kamikaze attacks in the Pacific. Then, in the 1960s, she got a new job: fishing astronauts out of the ocean after their space flights. Since 1982, she's been a museum, with fighter jets on her deck and the space shuttle Enterprise parked up top. So, yes, there's a space shuttle on a warship on the Hudson. Just a normal day in New York.",
      },
    ],
  },
  {
    id: 'marathon',
    name: 'The Marathon Course',
    area: 'All five boroughs, New York',
    blurb: 'All 26.2 miles of the New York City Marathon, Staten Island to Central Park, with thirteen stories. Great for a race-week preview in demo mode.',
    loop: false,
    officialM: 42195,
    rotate: 0,
    color: '#E0607E',
    path: marathonPath,
    stories: [
      {
        id: 'nycm-start',
        title: 'The start',
        at: marathonPath[0],
        short:
          'This is the start, at Fort Wadsworth on Staten Island. Ahead of you is the Verrazzano-Narrows Bridge. When it opened in 1964 it was the longest suspension bridge in the world.',
        long:
          'This is the start of the New York City Marathon, at Fort Wadsworth on Staten Island. A cannon fires, Frank Sinatra sings New York, New York, and tens of thousands of runners climb onto the Verrazzano-Narrows Bridge. When it opened in 1964, its main span was the longest of any suspension bridge on earth. The first mile is the steepest climb of the whole race, so take it easy. Look left for the Manhattan skyline, where you’re headed.',
      },
      {
        id: 'nycm-brooklyn',
        title: 'Welcome to Brooklyn',
        at: marathonPath[3],
        short:
          'Welcome to Brooklyn. This is Fourth Avenue, a long straight road through Bay Ridge and Sunset Park, and the crowds here are some of the loudest of the day.',
        long:
          'Welcome to Brooklyn, the borough where you’ll spend almost half the race. This is Fourth Avenue, a long, straight, slightly rolling road that carries you north through Bay Ridge and Sunset Park for miles. Bands play on the corners, and people bring their own signs, speakers and cowbells. It’s easy to get excited here and run too fast. Smile, wave, and keep it steady. There’s a long way to go.',
      },
      {
        id: 'nycm-1970',
        title: 'Four laps of the park',
        at: marathonPath[7],
        short:
          'The first New York City Marathon, in 1970, never left Central Park. 127 people ran four laps, the entry fee was one dollar, and only 55 finished.',
        long:
          'The first New York City Marathon, in 1970, never left Central Park. 127 people paid a one dollar entry fee to run four and a bit laps of the loop, and only 55 finished. Hardly anyone watched. In 1976, for the country’s two hundredth birthday, organizer Fred Lebow and his team sent the race through all five boroughs for the first time. Bill Rodgers won it that year and the next three years too, and the city has turned out to watch ever since.',
      },
      {
        id: 'nycm-atlantic',
        title: 'Lafayette Avenue',
        at: marathonPath[9],
        short:
          'You’ve turned onto Lafayette Avenue through Fort Greene and Clinton Hill. The road narrows and the crowds close in. This is one of the best stretches of the race.',
        long:
          'You’ve passed the Barclays Center and turned onto Lafayette Avenue, through Fort Greene and Clinton Hill. The road narrows, the brownstones close in, and the crowds stand just a few feet away, close enough for high fives. Many runners say this is their favorite part of the race. You’re around mile nine. Enjoy it, and save some energy for later.',
      },
      {
        id: 'nycm-williamsburg',
        title: 'Williamsburg',
        at: marathonPath[13],
        short:
          'This is Bedford Avenue in Williamsburg. The first part runs through a quiet Hasidic neighborhood, then the noise comes back as you head north toward Greenpoint.',
        long:
          'This is Bedford Avenue in Williamsburg. The first stretch runs through a Hasidic Jewish neighborhood, where the sidewalks are calmer and many people simply go about their day. It’s a good moment to check in with your body and your pace. Then the music comes back, louder than before, as you run north through the bars and cafes of hip Williamsburg and on into Greenpoint, the old Polish neighborhood.',
      },
      {
        id: 'nycm-pulaski',
        title: 'Halfway',
        at: marathonPath[19],
        short:
          'This is the Pulaski Bridge, over Newtown Creek into Queens, and the halfway point of the race. Thirteen point one miles down. Same again to go.',
        long:
          'This is the Pulaski Bridge, crossing Newtown Creek from Brooklyn into Queens, and right about here’s the halfway mark. Thirteen point one miles down, the same to go. Check your watch against your plan. If you feel good, hold back a little longer. If you’re hurting, that’s normal, and the next few miles through Long Island City are short and full of cheering before the big quiet bridge.',
      },
      {
        id: 'nycm-queensboro',
        title: 'The quiet bridge',
        at: marathonPath[25],
        short:
          'This is the Queensboro Bridge. Runners take the lower level, where no spectators are allowed, so all you hear is breathing and footsteps. Then comes First Avenue.',
        long:
          'This is the Queensboro Bridge, opened in 1909, and made famous by a Simon and Garfunkel song about the Fifty Ninth Street Bridge. Runners cross on the lower level, where no spectators are allowed. After miles of noise, it suddenly goes quiet. All you hear is breathing and footsteps, and it’s a long, slow climb. Stay patient. At the far end, the ramp curves down onto First Avenue, and the sound of the crowd hits you like a wave.',
      },
      {
        id: 'nycm-first',
        title: 'First Avenue',
        at: marathonPath[29],
        short:
          'This is First Avenue, a wide road packed with crowds for more than three miles. It’s the loudest stretch of the race. Don’t let it pull you too fast.',
        long:
          'This is First Avenue. It’s wide and straight, and for more than three miles the crowds stand five and six deep on both sides. Friends and families wait here because it’s easy to reach, so this is where many runners finally spot their people. It’s the loudest part of the whole race, and the energy makes it very easy to speed up. Enjoy it, but keep your pace honest. The hardest miles are still ahead.',
      },
      {
        id: 'nycm-bronx',
        title: 'The Bronx',
        at: marathonPath[33],
        short:
          'You’ve crossed the Willis Avenue Bridge into the Bronx, around mile twenty. You only spend about a mile here, and this is often where the wall shows up.',
        long:
          'You’ve crossed the Willis Avenue Bridge into the Bronx, right around mile twenty. You only spend about a mile in this borough, but it’s a famous one. Twenty miles is where many runners hit the wall, when the body runs low on stored energy. The crowds here know it, and they cheer extra loud. Take a gel or a drink if you’ve one, and think about one bridge at a time.',
      },
      {
        id: 'nycm-harlem',
        title: 'Harlem',
        at: marathonPath[38],
        short:
          'Back in Manhattan, you’re running through Harlem and around Marcus Garvey Park. Gospel choirs and drummers line this stretch. Five miles to go.',
        long:
          'Back over the Madison Avenue Bridge, you’re in Manhattan for good, running down through Harlem and around Marcus Garvey Park. This is one of the warmest welcomes of the day, with gospel choirs, drum lines and whole families on the curb. You’ve got about five miles to go. Fifth Avenue is just ahead, and it climbs gently for a long time, so use the energy here.',
      },
      {
        id: 'nycm-fifth',
        title: 'Fifth Avenue',
        at: marathonPath[40],
        short:
          'This is the Fifth Avenue hill, a long, gradual climb beside Central Park. It’s not steep, but at mile twenty three it feels like a mountain. You’re almost in the park.',
        long:
          'This is the Fifth Avenue hill. It climbs slowly along the east side of Central Park, block after block, and at mile twenty three it can feel like a mountain. Museum Mile is on your left, and the trees of the park are on your right. At 90th Street, near the statue of Fred Lebow checking his watch, you turn into the park. From there, the roads are ones you probably know by heart.',
      },
      {
        id: 'nycm-grete',
        title: 'Grete Waitz',
        at: marathonPath[45],
        short:
          'Grete Waitz of Norway won this race nine times, more than anyone in history. In 1992 she ran it once more beside Fred Lebow, who was fighting cancer, so he could finish his own race.',
        long:
          'Grete Waitz of Norway won this marathon nine times, more than anyone else in history. Her first time, in 1978, she had never run a marathon before. In 1992, the race’s founder, Fred Lebow, was fighting brain cancer and wanted to run it one more time. Grete ran every step beside him, and they finished together, holding hands, in about five and a half hours. Two miles to go. Run them for someone.',
      },
      {
        id: 'nycm-finish',
        title: 'The finish',
        at: marathonPath[53],
        short:
          'Central Park South, Columbus Circle, and back into the park for the last few hundred meters. The finish line is by Tavern on the Green. You did it.',
        long:
          'Out along Central Park South, around Columbus Circle, and back into the park for the final stretch. The grandstands fill up, and the finish line waits by Tavern on the Green. Twenty six point two miles, five boroughs, and around fifty thousand finishers every year. Whatever your time, you just ran New York. Congratulations.',
      },
    ],
  },
];

export function getRoute(id: string | undefined): Route | undefined {
  return ROUTES.find((r) => r.id === id);
}
