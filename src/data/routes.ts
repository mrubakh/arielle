import type { LatLng } from '../lib/geo';

export type Story = {
  id: string;
  title: string;
  at: LatLng;
  /** The quick version, about 25 seconds spoken. */
  short: string;
  /** The full version, about a minute spoken. Told by default. */
  long: string;
  /** On a free run, how close (meters) counts as passing it. Big places get more. Default 150. */
  radius?: number;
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
          "Quick question. What do you do with eight hundred acres of swamp, rocks, and pig farms? In 1858, two guys named Frederick Law Olmsted and Calvert Vaux had an answer, and they won a city contest with it. They called it Greensward. Then crews spent years blasting rock and hauling in millions of cartloads of dirt. So those hills around you? Built on purpose. That lake? Dug by hand. Nearly everything wild in here is fake. It's the best fake in New York.",
        long:
          "Quick question. What do you do with eight hundred acres of swamp, rocks, pig farms, and bone-boiling plants? In 1858 the city held a contest to turn this mess into a park. Thirty-three teams entered. The winners were a farmer turned journalist named Frederick Law Olmsted and an English architect named Calvert Vaux, and they called their plan Greensward. Then things got loud. Crews set off more gunpowder here than was fired at the Battle of Gettysburg. Around twenty thousand workers hauled in millions of cartloads of dirt and stone. They planted hundreds of thousands of trees. So almost everything wild around you was built on purpose. The hills? Sculpted. The lakes? Dug by hand. The rocky bits that look like they've been here forever? Some of them were polished up so they'd look even older. Olmsted wanted city people to feel like they'd escaped to the countryside, just for an afternoon. Here's the wild part: it worked so well that cities all over the world copied it. So enjoy the fake forest. It's the most convincing fake in New York.",
      },
      {
        id: 'wollman',
        title: 'The Pond and Gapstow Bridge',
        at: p(40.767, -73.9727),
        short:
          "See that stone bridge over the pond? That's Gapstow Bridge, one of the most photographed spots in the whole park. And here's the twist: it's the sequel. The first bridge was wood and iron, and it wore out. This stone one went up in 1896. Now look behind it, at those fancy hotels along Central Park South. That exact view has been in about every New York movie you've ever seen. So go ahead. Look famous as you run past.",
        long:
          "See that stone bridge over the pond? That's Gapstow Bridge, and it might be the most photographed bridge in the park. But here's a secret: it's a sequel. The first Gapstow Bridge, from 1874, was a fancy thing made of wood and cast iron, designed by Jacob Wrey Mould, the same guy behind a lot of the park's prettiest details. Wood and New York winters don't get along, so by 1896 it was falling apart, and the city swapped it for this rough stone arch. Now look past it, at the towers along Central Park South. On the left, that grand old building with the green roof is the Plaza Hotel, where a kid named Eloise lived in the books, and where Kevin hid out in Home Alone 2. That view has been in so many movies that location scouts basically have it on speed dial. And in winter, the pond freezes over and the ducks have to figure out where to go. Which, yes, is exactly what Holden Caulfield kept wondering about in The Catcher in the Rye. So the next time you watch a New York movie, look for this bridge. You'll see it everywhere.",
      },
      {
        id: 'cat-hill',
        title: 'Cat Hill',
        at: p(40.7755, -73.9675),
        radius: 180,
        short:
          "Don't look now, but something's been watching you. Up on the rocks, crouched low, there's a panther. Bronze, thankfully. A sculptor named Edward Kemeys put it there in 1883, half hidden on purpose, so it would give people a jolt. More than a hundred and forty years later, it still gets them. That's why every runner in the city calls this Cat Hill. So drive your arms. The cat's not chasing you. But pretend it is.",
        long:
          "Don't look now, but you're being watched. Somewhere up on the rocks, crouched low, there's a panther ready to pounce. Don't worry. It's bronze. It's called Still Hunt, and a sculptor named Edward Kemeys put it there in 1883. Kemeys was one of the first American artists to sculpt American animals, and he'd spent time out West watching real mountain lions hunt. He knew they don't chase you in the open. They wait, perfectly still, above the trail. So he did the same thing here: no big pedestal, no plaque in your face, just a cat tucked into the rocks, over the road, so it catches you off guard. And a hundred and forty years later, it still gets people. Tourists jump. Dogs bark at it. Kids swear it moved. That's why every runner in the city calls this Cat Hill. It's one of the most famous little climbs in New York, and the New York City Marathon's last miles come through this side of the park too. So here's the plan. Lean in a little, drive your arms, and keep your eyes on the rocks. The cat's not really chasing you. But it helps to pretend.",
      },
      {
        id: 'cleopatra',
        title: "Cleopatra's Needle",
        at: p(40.7797, -73.9651),
        short:
          "Somewhere behind the Met is the oldest thing in New York. Older than the city. Older than the country. Older than Cleopatra, actually, so the name Cleopatra's Needle is a total lie. It's an Egyptian obelisk, carved around 1450 BC. Egypt gave it to the United States, and in 1881 it crossed the Atlantic. Then someone had to move a couple hundred tons of granite across Manhattan. Their plan? Roll it on cannonballs. It took months. So whatever your run feels like today, it's easier than that.",
        long:
          "Somewhere just behind the Met is the oldest thing in New York. Older than the city. Older than the country. Older than Cleopatra, actually, so the name Cleopatra's Needle is a total lie. It's an Egyptian obelisk, carved around 1450 BC for a pharaoh named Thutmose the Third. Two hundred years later, Ramses the Second carved his own name on it too, because why make your own monument when you can sign someone else's? Then the Romans moved it to Alexandria, and it stood there for almost two thousand years. In 1879, Egypt offered it to the United States, and a Navy officer named Henry Gorringe got the job of bringing it here. He cut a hole in the side of a steamship, slid about two hundred tons of granite inside, and sailed it across the Atlantic. That was the easy part. Getting it from the Hudson River to this hill took a hundred and twelve days. The crew rolled it across Manhattan on tracks and cannonballs, a few feet at a time. In January 1881, they tipped it upright, and thousands of people came out in the freezing cold to watch. It has a twin, too, in London. So whatever your run feels like today, it's easier than that.",
      },
      {
        id: 'lebow',
        title: "Engineers' Gate and Fred Lebow",
        at: p(40.7846, -73.9597),
        short:
          "The first New York City Marathon cost one dollar to enter. It was 1970, it was laps of this park, and 127 people showed up. Only 55 finished. The guy who organized it, Fred Lebow, handed out old bowling trophies as prizes. Twenty-two years later, after a brain cancer diagnosis, he finally ran his own race, with nine-time champion Grete Waitz beside him the whole way. That's him in bronze near the gate, still checking his watch. Go on. Give him a split worth timing.",
        long:
          "The first New York City Marathon cost one dollar to enter. It was 1970, it was four and a bit laps of this park, and a hundred and twenty-seven people showed up. Only fifty-five finished. The man who dreamed it up was Fred Lebow, a garment-business guy who'd come to New York from Romania, and who fell for running a little late in life. He handed out old bowling trophies as prizes. He talked the city into letting the race cross all five boroughs in 1976. And he turned a handful of weirdos running in circles into the biggest marathon in the world. Then, in 1990, doctors found brain cancer. Lebow had organized the race for twenty years, but he'd never actually run it himself. So in 1992, at age sixty, in the middle of treatment, he did. And running beside him the entire way was Grete Waitz, who'd won the race nine times. They finished together in about five and a half hours, both crying. Lebow died two years later. Today he stands in bronze near Engineers' Gate on the East Side, checking his watch, timing every runner who goes by. So go on. Give Fred a split worth timing.",
      },
      {
        id: 'mcgowns',
        title: "McGown's Pass",
        at: p(40.7942, -73.953),
        short:
          "Picture this hill covered in redcoats. During the Revolution, British and Hessian troops camped right up here. Then, in 1814, the city panicked that the British were coming back, and volunteers from all over New York grabbed shovels and rushed up here to build forts. They dug, and dug, and dug. And then? The British never showed up. Not one shot. So if your legs feel like they're working hard on this hill for no reason, you're carrying on a proud local tradition.",
        long:
          "Picture this hill covered in redcoats. During the Revolution, the British and their Hessian soldiers camped up around here, because this pass was one of the few easy ways through the rocky north end of Manhattan. It was named for a family called McGown, who ran a tavern nearby, so, naturally, the soldiers spent a lot of time there. Then came the War of 1812. In August 1814, word reached New York that the British had burned Washington, D.C. The White House. The Capitol. Gone. And everyone here thought, well, we're next. So the whole city panicked. Volunteers poured in from everywhere: butchers, students, firefighters, whole church congregations, grabbing shovels and rushing up these hills to build forts. They dug trenches and walls and little stone towers all across this end of the island. They worked for weeks. And then? The British never showed up. Not one shot was fired. The war ended a few months later. So if your legs feel like they're working very hard on this hill for no reason at all, congratulations. You're carrying on a proud New York tradition.",
      },
      {
        id: 'conservatory',
        title: 'Conservatory Garden and the Meer',
        at: p(40.796, -73.9536),
        radius: 200,
        short:
          "Here's a secret most runners blow right past. Tucked off to the side, behind tall iron gates, there's a hidden formal garden. Six acres of fountains and flowers. And those gates? They used to guard a Vanderbilt mansion on Fifth Avenue. The richest family in America, and now their front gate lets anybody in for free. Just north is the Harlem Meer. Meer is Dutch for lake. So, technically, it's called the Harlem Lake Lake. Nobody tell them.",
        long:
          "Here's a secret most runners blow right past. Off to the side, behind tall iron gates, there's a hidden formal garden. Six acres of fountains, flower beds, and perfectly trimmed hedges, and it's the only formal garden in the whole park. Those gates have a story too. They were made in Paris in 1894 for the Vanderbilt mansion down on Fifth Avenue, back when the Vanderbilts were the richest family in America. When the mansion got torn down, the gates were given to the park. So now the front door of America's richest family lets anybody in for free. Inside, there are three gardens. One is Italian, with a huge lawn and a fountain. One is French, with a fountain of three dancing women. And one is English, with a statue of two kids from the book The Secret Garden. It's also a favorite spot for weddings, so don't be surprised if you see a bride in the distance. And just north of the garden is the Harlem Meer. Meer is Dutch for lake. So, technically, it's called the Harlem Lake Lake. Nobody tell them.",
      },
      {
        id: 'harlem-hill',
        title: 'Harlem Hill and the first marathon',
        at: p(40.7988, -73.9562),
        radius: 200,
        short:
          "Feel that? That's Harlem Hill, and it's mean. Now imagine running it over and over. In 1970 the very first New York City Marathon was just laps of this park. 127 people paid one dollar to enter, and only 55 finished. The winner, a firefighter named Gary Muhrcke, kept charging up this hill while people walking their dogs wondered what on earth was going on. Today, more than fifty thousand people finish that race. And it all started right here. Short steps. You've got this.",
        long:
          "Feel that? That's Harlem Hill, and it's mean. It's the biggest climb on the Central Park loop, and every runner in the city has a strong opinion about it. Now imagine running it over and over, on purpose. In 1970, the very first New York City Marathon was just laps of this park. A hundred and twenty-seven people paid one dollar to enter. Only fifty-five finished. The winner was a New York firefighter named Gary Muhrcke, who charged up this hill again and again while people walking their dogs wondered what on earth was going on. He won in two hours and thirty-one minutes, and took home a secondhand trophy. A few years later, the race moved out onto the streets of all five boroughs, and it exploded. Today more than fifty thousand people finish it, and about two million people line the streets to cheer. That's the biggest marathon on the planet, and it all started right here, with a few dozen people grinding up this exact slope. So short steps, quick feet, and keep your head up. You're running in some very famous footsteps.",
      },
      {
        id: 'blockhouse',
        title: 'The Blockhouse',
        at: p(40.7966, -73.9598),
        short:
          "Somewhere up in those woods, there's a tiny stone fort. It's the oldest building in Central Park, built in 1814 to guard the city from the British. Here's the funny part. It's older than the park by more than forty years, and nobody ever fired a single shot from it. Olmsted and Vaux could have knocked it down. Instead, they kept it as a ruin, hidden in the trees, like a secret level in a video game. Go find it someday when you're not in a hurry.",
        long:
          "Somewhere up in those woods, there's a tiny stone fort. It's called the Blockhouse, and it's the oldest building in Central Park. It went up in 1814, during the War of 1812, when New Yorkers were sure the British were about to invade. Volunteers built a chain of forts across the north end of Manhattan, and this little guy sat on a cliff with a cannon on the roof, watching over the road below. Here's the funny part. The British never came. Nobody ever fired a single shot from it. The war ended, the soldiers went home, and the Blockhouse just sat there, slowly losing its roof. Forty years later, when Olmsted and Vaux designed the park, they could have knocked it down. Instead they did something clever. They kept it as a ruin, half hidden on the hilltop, so people would stumble onto it and feel like they'd discovered something ancient. Today it's got no roof, no door, and no cannon. Just stone walls, trees, and a great view over Harlem. It's like a secret level in a video game. So go find it someday, when you're not in a hurry.",
      },
      {
        id: 'seneca',
        title: 'Seneca Village',
        at: p(40.7838, -73.9692),
        radius: 200,
        short:
          "Here's something most people running past have no idea about. Right around here, a whole neighborhood used to stand. It was called Seneca Village. Starting in 1825, it was one of the first places in New York where Black families could own land, and owning land meant Black men here could vote. By the 1850s it had a few hundred people, churches, and a school. Then the city decided it wanted a park. In 1857, everyone was forced out, and the village came down. The grass you're running past was their front yards.",
        long:
          "Here's something most people passing by have no idea about. Over toward the west side, between about 82nd and 89th Street, a whole neighborhood used to stand. It was called Seneca Village. In 1825, a Black shoe shiner named Andrew Williams bought three lots of land here. Others followed. Back then, a Black man in New York could only vote if he owned two hundred and fifty dollars of property. So owning land up here meant owning a vote. Seneca Village grew to a couple hundred people, mostly Black, along with Irish and German immigrants. It had three churches, a school, gardens, and homes. It was, by many accounts, a pretty good place to live. Then, in the 1850s, the city decided it wanted a park. It took the land, paid the owners whatever it decided the land was worth, and by 1857 everyone had been forced out. The houses came down, and for more than a century the village was mostly forgotten. Then, in 2011, archaeologists dug here and found pieces of it: a foundation, dishes, a child's shoe. So the grass around here? It used to be somebody's front yard.",
      },
      {
        id: 'strawberry',
        title: 'Strawberry Fields',
        at: p(40.7757, -73.9752),
        radius: 180,
        short:
          "That quiet garden coming up is Strawberry Fields. John Lennon lived right across the street, in the Dakota, that spooky, castle-looking building, and he walked in this part of the park all the time. After he died, Yoko Ono helped turn this corner into a memorial, and it opened in 1985. In the middle there's a round mosaic with one word on it: Imagine. Almost any day you come by, someone's playing a Beatles song next to it. Usually a little off-key. It's perfect.",
        long:
          "That quiet garden nearby is Strawberry Fields, and it's named after a Beatles song. John Lennon lived right across the street in the Dakota, that spooky, castle-looking apartment building at 72nd Street. He walked in this part of the park all the time with Yoko Ono and their son Sean. In December 1980, Lennon was shot outside the Dakota, and the whole world mourned. Afterward, Yoko paid to turn this corner into a memorial, and countries all around the world sent plants and trees for it. It opened in 1985, on what would have been his forty-fifth birthday. In the middle, there's a round black and white mosaic, a gift from the city of Naples, Italy, with a single word on it: Imagine. It's officially a quiet zone, no loud games, no sports. And yet, almost any day you come by, someone's playing guitar next to it, singing Beatles songs, usually a little off-key. On his birthday and on the anniversary of his death, the whole place fills with flowers and candles and hundreds of people singing together. So if you hear music as you go by, that's not a coincidence. It's a tradition.",
      },
      {
        id: 'tavern',
        title: 'The sheep of Sheep Meadow',
        at: p(40.7718, -73.978),
        radius: 180,
        short:
          "Tavern on the Green is one of the fanciest restaurants in New York. It's also, technically, a barn. It was built in 1870 for an actual flock of sheep. Every morning a shepherd walked them across the road to graze on Sheep Meadow. That's how the park mowed its lawn. The sheep had the run of the place until 1934, when they got shipped out and the barn started serving dinner instead. So if you ever eat there, just know: you're sitting where the sheep used to sleep.",
        long:
          "Tavern on the Green is one of the fanciest restaurants in New York. Celebrities, wedding parties, giant chandeliers. It's also, technically, a barn. It was built in 1870 as a home for an actual flock of sheep. Every morning, a shepherd would stop traffic on the park road and walk about two hundred sheep across to graze on Sheep Meadow. Then he'd walk them all back at night. That was how the park mowed its biggest lawn. No machines, just very hungry sheep. This went on for more than sixty years. Then, in 1934, the city's powerful parks boss, Robert Moses, decided the sheep had to go. They were shipped off to Prospect Park in Brooklyn, and then on to a farm upstate. Some people said the sheep were inbred and sickly. Others said the Depression was on, and hungry people in the park were eyeing them as dinner. Either way, the barn got a makeover and reopened as a restaurant that same year. So the next time someone tells you they're going to Tavern on the Green for a fancy dinner, just know: they're eating in a sheep shed.",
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
        radius: 250,
        short:
          "That big lake nearby holds a billion gallons of water that nobody drinks. This reservoir was finished in 1862 to store water that traveled more than forty miles from the Croton River, back when New York was desperate for clean water after deadly cholera outbreaks. It was retired in 1993, but the water stayed. So now it's basically the city's biggest, most beautiful, totally useless bathtub. And runners have been circling it like sharks ever since.",
        long:
          "That huge lake nearby is the Reservoir, and it's holding about a billion gallons of water that nobody drinks. It was finished in 1862, back when New York was desperate for clean water. Just a few decades earlier, cholera outbreaks had killed thousands of people, and the city's wells were basically poison. So engineers built an aqueduct bringing fresh water more than forty miles from the Croton River upstate, and this reservoir became one of its giant storage tanks. It's about forty feet deep and covers more than a hundred acres, roughly an eighth of the whole park. For over a century, it did its job. Then, in 1993, the city built bigger, deeper tunnels and didn't need it anymore. So what happened to the water? Nothing. It just stayed. Today it's basically the city's biggest, most beautiful, totally useless bathtub. Ducks love it. Herons fish in it. And the running track around it, about a mile and a half, is probably the most famous jogging loop in the world. Runners have been circling it like sharks for decades. You're in very good company.",
      },
      {
        id: 'res-jackie',
        title: 'Jacqueline Kennedy Onassis',
        at: reservoirPath[13],
        radius: 250,
        short:
          "If you'd been by this reservoir early in the morning back in the day, you might have passed a former First Lady. Jacqueline Kennedy Onassis lived a few blocks away on Fifth Avenue, and she jogged the track around it. She also helped save Grand Central Terminal from being torn down, which is a pretty good side project. After she died in 1994, the city named this reservoir after her. So, yes. That water over there is officially Jackie O's.",
        long:
          "If you'd been near the Reservoir early in the morning, back in the 1980s, you might have seen a former First Lady jogging by. Jacqueline Kennedy Onassis lived just a few blocks away, on Fifth Avenue, with a view right over this water. She ran the track around it, often in a headscarf and sunglasses, trying not to get recognized. Usually, she got recognized. Jackie had a very busy life after the White House. She worked as a book editor in New York for almost twenty years. And she led one of the most famous fights in the city's history. In the 1970s, developers wanted to knock down Grand Central Terminal and put a skyscraper on top. Jackie stood up, gave speeches, rode a special train to Washington, and helped take the fight all the way to the Supreme Court. They won. Grand Central is still standing because of her and the people who fought with her. After she died in 1994, the city named this reservoir after her. So, yes. That big shimmering lake is officially the Jacqueline Kennedy Onassis Reservoir. Not bad for a morning jogger.",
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
        radius: 220,
        short:
          "Those stone buildings by the water look like tiny castles. They're not. Inside, workers used to crank giant valves to send water out to the city. Not glamorous. But here's the payoff. From the north end, turn and look south. The whole Midtown skyline lines up over the water. It's one of the best views in New York, and the only way to get it is to be right here, running. So take a second and look. You've earned it.",
        long:
          "Those stone buildings by the water look like tiny castles. They're not. They're gatehouses, from the 1860s, and inside, workers used to crank huge iron valves that sent water out to the whole city. Imagine being the person in charge of the faucet for New York. Not glamorous, but pretty important. Here's the payoff, though. From the north end of the Reservoir, turn around and look south. The whole Midtown skyline lines up over the water, from the new supertall towers on Billionaires' Row to the older skyscrapers behind them. On a calm day, the buildings reflect perfectly in the water, upside down. At sunset, the windows light up orange. It's one of the best views in New York, and the funny thing is, you can't get it from any rooftop bar or observation deck. The only way to see it is from right around here, on foot. Photographers come here with tripods at dawn just for this shot. So you're getting it for free, in the middle of a run. Take a second and look. You've earned it.",
      },
      {
        id: 'res-bridle',
        title: 'The bridle path',
        at: reservoirPath[38],
        radius: 200,
        short:
          "See that dirt path nearby? That's the bridle path, built for horses, and it winds for about four and a half miles. Back in the day, rich New Yorkers trotted around here to see and be seen. The horses are mostly gone now, but the dirt stayed, and runners figured out it's some of the softest ground in Manhattan. So if your knees are filing a complaint, hop down there. They'll thank you.",
        long:
          "See that dirt path nearby? That's the bridle path. It was built for horses, and it winds for more than four miles through the park. Back in the 1800s, rich New Yorkers rode here on weekends to show off their horses, their carriages, and their outfits. It was basically the Instagram of the Gilded Age. People came just to see who was riding with whom. For more than a century, there were stables just west of the park, on 89th Street, and riders trotted through the streets of the Upper West Side to get here. The last of those stables closed in 2007, so these days you'll rarely see a horse on it. Maybe a police horse, every now and then. But the dirt stayed. And runners figured out a long time ago that it's some of the softest ground in Manhattan. Less pounding, fewer crowds, and you get to feel like you're out in the countryside. So if your knees are starting to file a complaint, hop over onto the dirt for a while. They'll thank you. And if you do see a horse, it has the right of way. It was here first.",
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
          "The angel on top of that fountain is a trailblazer. She's called the Angel of the Waters, and she was unveiled in 1873. Her sculptor was Emma Stebbins, and she was the first woman ever hired by New York City to make a major public artwork. Stebbins got the job partly because her brother ran the park's board. People grumbled. Then they saw the angel, and mostly stopped grumbling. The angel is a thank-you note for clean water. She celebrates the Croton Aqueduct, which finally gave New Yorkers something safe to drink after years of deadly disease. In her hand she holds a lily, a symbol of purity. And here's a detail most people never notice: walk under the terrace, into the arcade, and look up. The ceiling is covered in about fifteen thousand colorful tiles. They spent decades hidden under grime before they were restored. Bethesda Terrace has been in countless movies and TV shows, and on weekends you'll hear musicians playing under those arches, because the echo there is incredible. So next time you come through, duck under and look up. Most people walk right past it. Now you won't.",
      },
      {
        id: 'heart-bow',
        title: 'Bow Bridge',
        at: p(40.7758, -73.9718),
        short:
          "This is Bow Bridge, and it's been in more movies than most actors. It's cast iron, from 1862, and it's named for its curve, like the bow of a violin. It's also where a ridiculous number of people get engaged. So, quick check: if someone in front of you is down on one knee, maybe swing wide. On the far side is the Ramble, a deliberately wild maze of woods where it's surprisingly easy to get lost. Even for New Yorkers.",
        long:
          "This is Bow Bridge, and it's been in more movies than most actors. It's made of cast iron, from 1862, and it was designed by Calvert Vaux and Jacob Wrey Mould. It's named for its curve, like the bow of a violin. It's also where a ridiculous number of people get engaged. So, quick check: if someone nearby is down on one knee, maybe swing wide. And here's a fun bit of engineering. To let the bridge expand in the summer heat and shrink in the winter cold, the builders put it on giant iron rollers. Cannonballs, basically. So this pretty bridge is sitting on a set of hidden ball bearings. On the far side is the Ramble, a deliberately wild maze of woods, with twisting paths and streams and rocks, designed to make you feel lost in the forest in the middle of Manhattan. It works. Even lifelong New Yorkers get turned around in there. It's also one of the best bird-watching spots in North America. Hundreds of kinds of birds stop by every spring and fall on their migrations. So if you ever see someone in the Ramble staring into a tree with giant binoculars, they're not lost. They're birding.",
      },
      {
        id: 'heart-belvedere',
        title: 'Belvedere Castle',
        at: p(40.7794, -73.9691),
        short:
          "There's a castle up on those rocks, and it was built for no reason. Seriously. Calvert Vaux designed Belvedere Castle just to be a lookout. Belvedere means beautiful view. But in 1919 it got a real job: weather station. So when the news says it's ninety degrees in Central Park, those readings come from right around here. Next time your run is brutally hot, you know exactly who to blame.",
        long:
          "There's a castle up on those rocks, and it was built for basically no reason. Calvert Vaux designed Belvedere Castle in the 1860s, and it was what's called a folly: a building that's just there to look cool. Belvedere is Italian for beautiful view. It sits on one of the highest points in the park, so it was meant to be a lookout where people could climb up and admire everything. For a while, that was it. Then, in 1919, it finally got a real job. It became a weather station. And it's been one ever since. So whenever you hear on the news that it's ninety-five degrees in Central Park, or that the park got ten inches of snow, those readings come from instruments right around here. Which means this little castle is kind of the official thermometer for the entire city. Below it is Turtle Pond, where, yes, actual turtles sunbathe on the rocks on warm days. So next time your run is brutally hot and the news says it's a record, you know exactly which castle to blame.",
      },
      {
        id: 'heart-lawn',
        title: 'The Great Lawn',
        at: p(40.7813, -73.9665),
        radius: 250,
        short:
          "Here's a weird one. This giant lawn used to be a lake. A whole reservoir sat right here until the city drained it in the 1930s and filled it in. Then, in 1981, about half a million people packed onto it for a free Simon and Garfunkel reunion concert. Half a million people. That's more than live in most American cities, all sitting on top of an old reservoir, listening to two guys and a guitar.",
        long:
          "Here's a weird one. That giant lawn nearby used to be a lake. From 1842, a big rectangular reservoir sat right there, holding water from the Croton Aqueduct. It's older than the park itself. When the bigger Reservoir to the north was finished, this one became less useful, and in the 1930s the city drained it. And then something surprising happened. During the Great Depression, people who'd lost their homes moved into the empty reservoir bed and built shacks out of anything they could find. They called it Hoover Valley, after the president. Some of the shacks even had chimneys. Eventually, the city filled in the hole, partly with dirt and rock dug out for new buildings and subway tunnels around Manhattan, and planted grass on top. That's the Great Lawn. Then, in 1981, about half a million people packed onto it for a free Simon and Garfunkel reunion concert. Half a million people. That's more than live in most American cities, all sitting on top of an old reservoir, listening to two guys and a guitar. Today, the Philharmonic plays there in summer, and on a nice day it's covered in softball games and picnic blankets.",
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
          "Here's a little Brooklyn gossip. After Olmsted and Vaux finished Central Park, Brooklyn, which was still its own city back then, hired them to do it all again. And a lot of people, including Olmsted and Vaux themselves, think the sequel came out better. Fewer roads cutting through, bigger meadows, and more room to breathe. Don't tell Manhattan. Prospect Park opened in 1867 and covers more than five hundred acres. Now, that giant arch at Grand Army Plaza. It's the Soldiers' and Sailors' Arch, built in the 1890s to honor the Union troops who fought in the Civil War. The architect, John Duncan, also designed Grant's Tomb, so, if you're keeping score, that's one man and two very serious monuments. On top, there's a huge bronze chariot pulled by four horses, with a figure of Columbia, a symbol of America, riding it. Here's the fun part: the arch is hollow. There's a spiral staircase inside, and on certain weekends they open it up and let you climb to the top. The view over Brooklyn is amazing. Also, it's a great place to start a run. Just saying.",
      },
      {
        id: 'pp-meadow',
        title: 'The Long Meadow',
        at: prospectPath[2],
        radius: 300,
        short:
          "That huge lawn is the Long Meadow, about ninety acres, almost a mile long. And it's playing a trick on you. Olmsted and Vaux shaped it so you can never quite see the far end, which makes it feel even bigger than it is. Sneaky. For years, a flock of sheep did the mowing, with a real shepherd watching over them. Now the sheep are gone and it belongs to dogs, frisbees, and half of Brooklyn on a summer Saturday.",
        long:
          "That huge lawn nearby is the Long Meadow. It's about ninety acres and almost a mile long, which makes it the longest open meadow in any city park in America. And it's playing a trick on you. Olmsted and Vaux shaped the land with gentle rises and clusters of trees so you can never quite see the far end. Your brain assumes it goes on forever. Sneaky. They wanted people from the crowded city to walk in and feel like they'd stepped into endless countryside. For years, a flock of sheep grazed here to keep the grass short, with a real shepherd watching over them. The sheep are long gone. Now the meadow belongs to dogs, frisbees, picnics, pickup soccer, and about half of Brooklyn on a summer Saturday. And here's something fun. Before nine in the morning, dogs are allowed off leash here, so early runners get to watch hundreds of very happy dogs sprinting around at full speed. It's basically the happiest place in the borough. So if you're out early, slow down for a second and enjoy the show. Nobody is having a better morning than those dogs.",
      },
      {
        id: 'pp-litchfield',
        title: 'Litchfield Villa',
        at: prospectPath[4],
        short:
          "See the fancy house with the towers up the slope? That's Litchfield Villa, from 1857. A railroad and real estate guy named Edwin Litchfield owned a lot of this land, and he built himself an Italian-style country mansion. Then the city decided it wanted a park, and bought the land right out from under him. The house survived, though. Today it's the Brooklyn headquarters of the Parks Department. So the people who mow the Long Meadow get to commute to a mansion.",
        long:
          "See the fancy house with the towers, up on the slope? That's Litchfield Villa, built in 1857. A lawyer and railroad man named Edwin Litchfield owned a big chunk of this part of Brooklyn, and he hired a famous architect, Alexander Jackson Davis, to build him an Italian-style country mansion, with towers, columns, and a view all the way to the harbor. It must have been amazing. For about a decade. Then the city of Brooklyn decided it wanted a big park, and Litchfield's land was right in the middle of the plan. So the city bought the land, pretty much right out from under him. He fought about it, and he even stayed on in the house for a while. But eventually he left, and the park took over. The house survived, though. In the 1880s, the Parks Department moved in, and it's been their Brooklyn headquarters ever since. So the people who keep this park running, who mow the meadows and fix the paths and plant the trees, get to commute to a mansion every day. Honestly, that's a pretty good perk.",
      },
      {
        id: 'pp-lake',
        title: 'The Lake and the Peristyle',
        at: prospectPath[13],
        radius: 300,
        short:
          "Everything about this lake is fake, in the best way. It's about sixty acres, and every bit of it was dug by hand. It's also the only lake in all of Brooklyn. By the shore there's a shelter ringed with tall columns, the Peristyle, designed by the same firm that built the old Penn Station. Basically, it's a very elegant place to get out of the sun. This flat stretch is the perfect spot to settle into your pace.",
        long:
          "Everything about this lake is fake, in the best way. It's about sixty acres, and every bit of it was dug by hand in the 1860s. No machines, just shovels and workers. It's also the only lake in all of Brooklyn. Olmsted and Vaux shaped it with little coves and islands, so you can never see all of it at once, just like the meadow. Along the shore, there's a shelter ringed with tall columns, called the Peristyle. It was designed by McKim, Mead and White, the famous firm behind the original Penn Station. So if you want to see what that lost train station's style looked like, this tiny temple by the water gives you a hint. Nearby, there's an old boathouse that's now a nature center. In winter, the skating rink by the lake fills with people. And in summer, the water fills with ducks, geese, swans, turtles, and, occasionally, a cormorant drying its wings on a rock like it's showing off. This flat stretch along the water is also the perfect place to settle into your pace. Relax your shoulders. You've got some easy miles here.",
      },
      {
        id: 'pp-lefferts',
        title: 'Lefferts Historic House',
        at: prospectPath[17],
        short:
          "That old Dutch farmhouse over there has a wild past. The Lefferts family farmed in Flatbush for generations. During the Revolution, their first house got burned down, so they built this one in the 1780s. Then, in 1918, the city wanted to tear it down. So the family gave it away, and it was moved into the park to save it. A whole house, relocated. Now it's a little museum where kids can try farm life in old Brooklyn. Churning butter is harder than running. Probably.",
        long:
          "That old farmhouse nearby has a wild past. The Lefferts family were Dutch farmers who worked the land in Flatbush for generations. In August 1776, during the Battle of Brooklyn, their original house got burned down. And here's the twist: it wasn't the British who burned it. It was American soldiers, retreating, who set fire to it so the British couldn't use it. So the Lefferts family had to rebuild, and the house you see was finished in the 1780s. For more than a hundred years, it sat on Flatbush Avenue, as the farms turned into a city all around it. Then, in 1918, the family's descendants were about to sell the land, and the house was going to be torn down. So they gave it to the city on one condition: save it. And the city did something amazing. It moved the entire house, in one piece, into the park. Today it's a little museum where kids can churn butter, play old games, and see what farm life in Brooklyn was like two hundred years ago. Churning butter is harder than running, by the way. Probably.",
      },
      {
        id: 'pp-battle',
        title: 'Battle Pass',
        at: prospectPath[18],
        short:
          "August 1776. You're George Washington, and the biggest battle of the whole Revolution is about to happen right here. Your army holds this ridge. Your soldiers chop down a huge oak tree to block this exact road. Feeling good? Bad news. That night, the British march all the way around the far end of the ridge and hit you from behind. The Americans lost badly. But a few nights later, they escaped across the East River, hidden by fog. So the war kept going, and so should you.",
        long:
          "August 1776. You're George Washington, and the biggest battle of the entire American Revolution is about to happen right here. Your army holds a long ridge that runs through Brooklyn. It's thick with woods, and there are only a few roads through it. This is one of them. So your soldiers chop down a massive oak tree to block this exact road, and they dig in and wait. Feeling good? Here's the bad news. The British have about twenty thousand soldiers, and they have a local guide. That night, instead of attacking here, most of them march quietly around the far eastern end of the ridge, through a pass that's barely guarded. At dawn, they hit you from behind. The Americans are surrounded. It's a disaster. But then something lucky happens. A couple of nights later, Washington sneaks his entire army off Brooklyn, rowing across the East River in the dark. By morning, a thick fog rolls in and hides the last boats. When the British wake up, the Americans are gone. If that escape had failed, the war might have ended right there. So the war kept going, and so should you.",
      },
      {
        id: 'pp-hill',
        title: 'The hill home',
        at: prospectPath[20],
        short:
          "Okay. This is the hill. Every runner in Brooklyn knows it, and every runner in Brooklyn has complained about it. It climbs almost all the way back to Grand Army Plaza. The Brooklyn Half Marathon has started near here for years, and thousands of people meet this hill early, while they still think they're fresh. Short stride. Stand tall. Let your arms do some of the work. The arch will show up sooner than you think.",
        long:
          "Okay. This is the hill. Every runner in Brooklyn knows it, and every runner in Brooklyn has complained about it. It climbs on the east side of the park, almost all the way back up toward Grand Army Plaza, and it's one of those hills that looks easy from the bottom and keeps going long after you think it should stop. The Brooklyn Half Marathon, one of the biggest half marathons in the country, starts near the park, and thousands of runners meet this part of the park early, while they still feel fresh. Then they head down Ocean Parkway, all the way to the boardwalk at Coney Island. So, in a way, this hill is the price of a hot dog at the finish. Here's how to beat it. Shorten your stride. Stand tall. Let your arms do some of the work, and look a few steps ahead instead of all the way to the top. Some runners like to pick a tree and just aim for that tree, then pick another one. And remember, every hill ends. The arch will show up sooner than you think. And then it's all downhill. Well, mostly.",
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
        radius: 220,
        short:
          "That old pier with the clock tower is Pier A, one of the oldest piers left in Manhattan. It was built in the 1880s for the harbor police, and later it housed the fire department's boats. In 1919, the clock tower was dedicated to the soldiers of World War One, one of the first memorials like that in the country. Before you head north, look out past the water. Yep. That's the Statue of Liberty. Not a bad backdrop for a run.",
        long:
          "That old pier with the clock tower is Pier A, one of the oldest piers still standing in Manhattan. It was built in the 1880s for the Harbor Police and the Department of Docks, back when the harbor was crowded with ships and, let's be honest, a fair amount of crime. Later, the fire department kept its fireboats here, those boats that spray giant arcs of water to welcome ships into the harbor. In 1919, the clock tower was dedicated to the soldiers and sailors who died in World War One. It was one of the very first World War One memorials in the country. After years of sitting empty and falling apart, the pier was restored, and now it's a restaurant and bar where you can eat oysters and look at the harbor. And speaking of the harbor, before you head north, look out past the water. Yep. That's the Statue of Liberty, with Ellis Island just behind her. Not a bad backdrop for a run. Some people pay for a boat tour to see this. You just jogged here.",
      },
      {
        id: 'gw-landfill',
        title: 'A neighborhood made of dirt',
        at: greenwayPath[3],
        radius: 300,
        short:
          "Here's a fun one. Everything on your right used to be river. In the late 1960s, crews dug the foundations for the original World Trade Center and had to put more than a million cubic yards of dirt and rock somewhere. So they dumped a lot of it right here, in the Hudson. Today, about ninety acres of apartments, parks, and marinas sit on top of it. It's called Battery Park City, and it's basically a whole neighborhood made out of leftovers.",
        long:
          "Here's a fun one. Everything between this path and the old edge of Manhattan used to be river. In the late 1960s, crews dug the gigantic foundations for the original World Trade Center. They had to get rid of more than a million cubic yards of dirt and rock. That's enough to fill hundreds of thousands of dump trucks. So where did it go? Right here, into the Hudson. They built a giant box in the river and filled it up, along with sand pumped from the harbor floor. The result was about ninety acres of brand new land, and for years it was just an empty beach of dirt. People even held art shows and concerts out on the sand. Then, slowly, it turned into a neighborhood, with apartment towers, schools, parks, and a marina. It's called Battery Park City, and today thousands of people live here. So when people say New York is built on ambition, in this case, it's literally built on a hole in the ground from somewhere else. It's a whole neighborhood made out of leftovers. And honestly, it's one of the nicest places in the city to run.",
      },
      {
        id: 'gw-highway',
        title: 'The highway that fell down',
        at: greenwayPath[6],
        short:
          "The road next to you has a dramatic past. For decades, an elevated highway ran along here, high above the piers. Then, in 1973, a section near Gansevoort Street collapsed under a dump truck. Yes, really. The whole highway got shut down. A plan called Westway would have buried a new one under landfill, but people fought it in court for years, and it died in 1985. So instead of a highway, they built a park. The path you're on is the winner of a very long argument.",
        long:
          "The road nearby has a dramatic past. For decades, an elevated highway ran along the river here, high above the piers. It was built starting in 1929, and it was falling apart almost as soon as it was done. Then, in December 1973, a section near Gansevoort Street collapsed. It gave way under a dump truck. And here's the ridiculous part: the truck was carrying asphalt to repair the highway. So the highway collapsed under its own repair job. The whole thing got shut down. Then the city came up with a plan called Westway, to bury a brand new highway under fresh landfill in the river. It would have cost billions. People fought it in court for years. And in the end, what finally killed it? A fish. Judges ruled that filling in the river would hurt the striped bass that lived around the old piers. In 1985, Westway was dead. So instead of a giant highway project, the city built Hudson River Park, with bike lanes, lawns, and this running path. Which means you can thank a fish for your run today. Seriously. If you see a striped bass, say thank you.",
      },
      {
        id: 'gw-pier40',
        title: 'Pier 40',
        at: greenwayPath[7],
        radius: 250,
        short:
          "That giant square building on the water is Pier 40. It opened in the early sixties as a fancy terminal for ocean liners. Perfect timing, right? Except jet planes showed up at almost the same moment and stole all the passengers. Within a couple of decades, the ships were gone. So what do you do with a huge, empty ship terminal? You fill it with cars. It's mostly a parking garage now, with soccer fields in the middle and on the roof. Kids play ball over the river.",
        long:
          "That giant square building on the water is Pier 40. It opened in 1962 as a fancy new terminal for ocean liners, mostly the Holland America Line, sailing to Europe. It was huge, modern, and built for the future of travel. Perfect timing, right? Well, not exactly. At almost the same moment, jet planes showed up and made it possible to cross the Atlantic in hours instead of a week. Nearly overnight, everybody stopped taking boats. Within a couple of decades, the ships were gone, and the city was stuck with an enormous, empty ship terminal sticking out into the river. So what do you do with that? You fill it with cars. It became a giant parking garage, with some of the cheapest parking in Manhattan, which, let's be honest, still isn't cheap. Then, in the middle, they built soccer fields and baseball fields. So now, every weekend, thousands of kids play ball on artificial turf, sitting on top of a parking garage, sitting on top of the Hudson River. Only in New York would the solution to an empty ship terminal be a soccer field on a garage on the water.",
      },
      {
        id: 'gw-pier54',
        title: 'The Titanic survivors',
        at: greenwayPath[10],
        radius: 220,
        short:
          "Look for the floating garden on those tulip-shaped columns. That's Little Island, and it stands where Pier 54 used to be. On a rainy night in April 1912, a ship called the Carpathia docked right here, carrying about seven hundred survivors of the Titanic. Crowds waited in total silence. And three years later, the Lusitania left from this same pier on her final voyage. Today the only piece left of the old pier is its rusty steel entrance arch, just inland. Look for it.",
        long:
          "Look for the floating garden on those tulip-shaped columns. That's Little Island. It opened in 2021, and it's held up by a hundred and thirty-two concrete pots, each one shaped like a giant flower. But the spot it sits on has a much darker story. This used to be Pier 54. On a rainy night in April 1912, a ship called the Carpathia pulled in here. On board were about seven hundred people, the survivors of the Titanic. Tens of thousands of New Yorkers had come down to the waterfront to wait. And here's the eerie part. When the ship docked, the crowd was almost completely silent. Reporters said you could hear the rain. Families searched the faces coming down the gangway, looking for the people they loved. Many never found them. Three years later, in 1915, another famous ship left from this same pier: the Lusitania. It was sunk by a German submarine a week later. Today, the only piece left of the old pier is its rusty steel entrance arch, just inland from the island. So look for it as you go by. It's a doorway to a whole lot of history.",
      },
      {
        id: 'gw-chelsea',
        title: 'Chelsea Piers',
        at: greenwayPath[11],
        radius: 400,
        short:
          "This long row of buildings is Chelsea Piers. It was finished in 1910 for the biggest ocean liners in the world. And the most famous ship that was supposed to dock here? The Titanic. She never made it. As ships got even bigger, they moved north to longer piers, and these slowly fell apart. Now it's a giant sports complex, with ice rinks, a golf driving range, and climbing walls. So where people once waited for their luggage, they now wait for their turn on the ice.",
        long:
          "This long row of buildings along the river is Chelsea Piers. It was finished in 1910, designed by the same architects who built Grand Central, and it was made for the biggest, most luxurious ocean liners in the world. And the most famous ship that was supposed to dock here? The Titanic. She was scheduled to arrive at Pier 59 in April 1912. She never made it. But here's the chilling part. A few days after the sinking, the rescue ship Carpathia came up the Hudson, and before dropping off the survivors, she stopped right here, at Pier 59. Why? To return the Titanic's empty lifeboats. They were the only part of the ship that ever reached New York. As ocean liners kept getting bigger, they outgrew these piers and moved north. The buildings slowly fell apart, and for a while they were used as warehouses and even a city tow pound for cars. Then, in the 1990s, they got a whole new life as a giant sports complex, with ice rinks, a four-story golf driving range, climbing walls, and a bowling alley. So where people once waited nervously for their loved ones, they now wait for their turn on the ice.",
      },
      {
        id: 'gw-intrepid',
        title: 'The Intrepid',
        at: greenwayPath[15],
        radius: 300,
        short:
          "That enormous gray ship is the Intrepid, an aircraft carrier from 1943. She survived kamikaze attacks in the Pacific. Then, in the 1960s, she got a new job: fishing astronauts out of the ocean after their space flights. Since 1982, she's been a museum, with fighter jets on her deck and the space shuttle Enterprise parked up top. So, yes, there's a space shuttle on a warship on the Hudson. Just a normal day in New York.",
        long:
          "That enormous gray ship is the Intrepid, an aircraft carrier from 1943. She's about as long as three football fields, and she had a very eventful life. In World War Two, she got hit by a torpedo, and then by kamikaze planes, again and again. She spent so much time getting repaired that sailors nicknamed her the Dry I, as in dry dock. Japanese radio announced she'd been sunk. More than once. She kept coming back, so she also got a spookier nickname: the Ghost of the Pacific. Then, in the 1960s, she got a very different job. She fished astronauts out of the ocean after their space flights, including Scott Carpenter, one of the first Americans in orbit. In the 1970s, she was headed for the scrapyard, until a New York real estate developer named Zachary Fisher stepped in and saved her. Since 1982, she's been a museum, with fighter jets on her deck, a submarine parked next to her, and, up top, the space shuttle Enterprise. And here's the twist: the Enterprise never went to space. It was a test glider. So there's a space shuttle that never flew to space, sitting on a warship that refused to sink, parked in the Hudson. Just a normal day in New York.",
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
