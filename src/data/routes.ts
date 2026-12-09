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
          'Welcome to Central Park. In 1858 Frederick Law Olmsted and Calvert Vaux won a design competition with a plan they called Greensward. Almost everything you will run past today was built by hand.',
        long:
          'Welcome to Central Park. In 1858 a superintendent named Frederick Law Olmsted and an architect named Calvert Vaux won a public design competition with a plan they called Greensward. The land was rocky and swampy, so crews moved millions of cartloads of earth and stone and planted thousands of trees. Nearly every hill, lake and meadow on this loop was shaped on purpose. The man on horseback at the corner behind you is part of the USS Maine monument, for the sailors lost when that ship exploded in Havana harbor in 1898.',
      },
      {
        id: 'wollman',
        title: 'The Pond and Gapstow Bridge',
        at: p(40.767, -73.9727),
        short:
          'To your right is the Pond, and the stone arch over it is Gapstow Bridge. The stone version went up in 1896, replacing a wooden one. It is one of the most photographed spots in the city.',
        long:
          'To your right is the Pond, and the stone arch over it is Gapstow Bridge. The first bridge here was wood and iron. It wore out, and the stone version you can see went up in 1896. With the hotels of Central Park South behind it, it is one of the most photographed views in New York. Just north of the Pond is Wollman Rink, where skaters have been circling under the skyline since 1950.',
      },
      {
        id: 'cat-hill',
        title: 'Cat Hill',
        at: p(40.7755, -73.9675),
        short:
          'This climb is Cat Hill. Look for the bronze panther crouched on the rocks above you. It is called Still Hunt, by Edward Kemeys, and it has been stalking runners since 1883.',
        long:
          'This climb is Cat Hill, one of the hills every New York runner knows. Look up at the rocks on your left for a bronze panther crouched and ready to pounce. The sculpture is called Still Hunt, by Edward Kemeys, one of the first American sculptors to specialize in wild animals. It was placed here in 1883, low and half hidden, so it would surprise people walking by. It still does. Keep your arms driving. The top is close.',
      },
      {
        id: 'cleopatra',
        title: "Cleopatra's Needle",
        at: p(40.7797, -73.9651),
        short:
          "Behind the Met is the oldest outdoor monument in New York: Cleopatra's Needle, an Egyptian obelisk made around 3,500 years ago. It arrived here in 1881.",
        long:
          "Just west of here, behind the Metropolitan Museum, stands the oldest outdoor monument in New York. Cleopatra's Needle is a granite obelisk carved in Egypt around 1450 BC, for the pharaoh Thutmose the Third. It is far older than Cleopatra. Egypt gave it to the United States, and in 1881 it was shipped across the Atlantic, rolled through Manhattan on cannonballs, and raised on the hill where it stands today.",
      },
      {
        id: 'lebow',
        title: "Engineers' Gate and Fred Lebow",
        at: p(40.7846, -73.9597),
        short:
          "This is Engineers' Gate, the starting line of countless New York Road Runners races. Nearby stands a statue of Fred Lebow, founder of the New York City Marathon, checking his watch.",
        long:
          "This is Engineers' Gate at 90th Street, the starting line for many New York Road Runners races. Nearby is a bronze statue of Fred Lebow, the man who founded the New York City Marathon, looking down at his watch. Lebow loved this park. In 1992, while recovering from brain cancer, he ran his own marathon one last time, side by side with his friend, the nine-time winner Grete Waitz.",
      },
      {
        id: 'mcgowns',
        title: "McGown's Pass",
        at: p(40.7942, -73.953),
        short:
          "You are passing McGown's Pass, an old route between hills. British troops camped here during the Revolution, and New Yorkers built forts here in the War of 1812.",
        long:
          "You are running through McGown's Pass, once the main road between the hills at the north end of Manhattan. During the Revolutionary War, British and Hessian troops camped on these heights. Then in 1814, afraid the British would come back, New Yorkers hurried to build forts up here, including one called Fort Fish. The forts never saw battle, but this end of the park still feels wilder, with rock, woods and hills.",
      },
      {
        id: 'conservatory',
        title: 'Conservatory Garden and the Meer',
        at: p(40.796, -73.9536),
        short:
          "Off to your right is the Conservatory Garden, the park's only formal garden, entered through gates that once stood at a Vanderbilt mansion. Beyond it is the Harlem Meer.",
        long:
          "Off to your right are two hidden gems. The Conservatory Garden is the only formal garden in Central Park, six acres of fountains and flower beds. You enter through tall iron gates that once stood in front of the Vanderbilt mansion on Fifth Avenue. Just north is the Harlem Meer, Dutch for lake. Rest here on a cool-down day. For now, get ready. The biggest hill of the loop is next.",
      },
      {
        id: 'harlem-hill',
        title: 'Harlem Hill and the first marathon',
        at: p(40.7988, -73.9562),
        short:
          'This is Harlem Hill. In 1970 the first New York City Marathon was run entirely inside this park, over and over this very hill. 127 people started. 55 finished. The entry fee was one dollar.',
        long:
          'This is Harlem Hill, the toughest climb on the loop. In September 1970 the very first New York City Marathon was run entirely inside Central Park, lap after lap, up this hill again and again. 127 runners paid a one dollar entry fee. Only 55 finished. The winner was a firefighter named Gary Muhrcke. Today more than fifty thousand people finish the race each year. Every one of them started here. Short steps, lean in, and own this hill.',
      },
      {
        id: 'blockhouse',
        title: 'The Blockhouse',
        at: p(40.7966, -73.9598),
        short:
          'Hidden in the woods to your left is the Blockhouse, a stone fort from 1814. It is the oldest building in Central Park, older than the park itself.',
        long:
          'Hidden on the rocky hill to your left is the Blockhouse, a small stone fort built in 1814 to guard the city during the War of 1812. It is the oldest building in Central Park, older than the park by more than forty years. No shots were ever fired from it. Olmsted and Vaux decided to keep it as a ruin in the woods, so their park would have a sense of history built in from the start.',
      },
      {
        id: 'seneca',
        title: 'Seneca Village',
        at: p(40.7838, -73.9692),
        short:
          'You are running past the site of Seneca Village, a community founded in 1825 where many Black New Yorkers owned land and could vote. The city took it in 1857 to build this park.',
        long:
          'You are running past the site of Seneca Village. Starting in 1825, it grew into a community of a few hundred people, most of them African American, along with Irish and German immigrants. Owning property here meant Black men could meet the requirement to vote in New York. The village had homes, churches and a school. In 1857 the city took the land by eminent domain to build Central Park, and the residents were forced out. Today markers along the paths tell their story.',
      },
      {
        id: 'strawberry',
        title: 'Strawberry Fields',
        at: p(40.7757, -73.9752),
        short:
          'To your right is Strawberry Fields, dedicated in 1985 to John Lennon, who lived across the street at the Dakota. Look for the round mosaic that says Imagine.',
        long:
          'To your right is Strawberry Fields, a quiet, tree-filled corner dedicated to John Lennon in 1985. Lennon lived across the street in the Dakota and often walked in this part of the park. Yoko Ono helped create the memorial. Its centerpiece is a round black and white mosaic with a single word: Imagine. On most days you will find flowers on it, and someone playing a guitar nearby.',
      },
      {
        id: 'tavern',
        title: 'The sheep of Sheep Meadow',
        at: p(40.7718, -73.978),
        short:
          'That building on your right, Tavern on the Green, was built in 1870 as a barn for sheep. A real flock grazed on Sheep Meadow until 1934. You are almost home.',
        long:
          'That building on your right is Tavern on the Green, but it started life in 1870 as a sheepfold, a barn for an actual flock of sheep. Every morning a shepherd led them across the drive to graze on Sheep Meadow, which kept the grass trimmed. The sheep stayed until 1934, when they were sent away and the barn became a restaurant. You are less than half a mile from the finish. Bring it home strong.',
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
          'This reservoir was finished in 1862 and holds about a billion gallons of water. It was built to store water carried to the city by the Croton Aqueduct.',
        long:
          'You are running around a lake that was built by hand. The reservoir was finished in 1862, covers about 106 acres, and holds roughly a billion gallons of water. It stored fresh water carried more than forty miles from the Croton River by aqueduct, at a time when the city was desperate for clean water after cholera outbreaks. It was taken out of use in 1993, but the water stayed.',
      },
      {
        id: 'res-jackie',
        title: 'Jacqueline Kennedy Onassis',
        at: reservoirPath[13],
        short:
          'In 1994 the reservoir was renamed for Jacqueline Kennedy Onassis, who lived nearby on Fifth Avenue and often ran on this very track.',
        long:
          'In 1994 the reservoir was renamed for Jacqueline Kennedy Onassis. She lived a few blocks away on Fifth Avenue and was often seen running on this path, usually early in the morning. She also fought to protect New York landmarks, including Grand Central Terminal. Look east and you can see the apartment buildings of Fifth Avenue lined up along the park.',
      },
      {
        id: 'res-lebow',
        title: "Engineers' Gate",
        at: reservoirPath[18],
        short:
          "Just east of here is Engineers' Gate, the starting line for many New York Road Runners races, and a statue of marathon founder Fred Lebow checking his watch.",
        long:
          "Just east of the track is Engineers' Gate at 90th Street. It is the starting line for many New York Road Runners races, and home to a bronze statue of Fred Lebow, who founded the New York City Marathon. He is checking his watch, so check yours. How is your pace?",
      },
      {
        id: 'res-north',
        title: 'The North Gatehouse',
        at: reservoirPath[25],
        short:
          'The stone building ahead is a gatehouse. Workers once used the machinery inside to control the flow of water in and out of the reservoir.',
        long:
          'The stone buildings around the edge of the reservoir are gatehouses. Inside, workers turned huge valves to control how water flowed in from the aqueduct and out to the city’s pipes. From the north end you get one of the best skyline views in New York, with the towers of Midtown rising over the water. Take a second and look south.',
      },
      {
        id: 'res-bridle',
        title: 'The bridle path',
        at: reservoirPath[38],
        short:
          'The dirt path just below you is the bridle path. It was built for horseback riders, and it winds through the park for about four and a half miles.',
        long:
          'Just below the running track is the bridle path, a soft dirt trail built for horseback riders. It winds for about four and a half miles through the park. Horses are rare now, but runners love it because it is easy on the legs. If your knees want a break on the next lap, this is the place.',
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
          'The statue on Bethesda Fountain is the Angel of the Waters, unveiled in 1873. Its sculptor, Emma Stebbins, was the first woman commissioned to make a major public artwork in New York.',
        long:
          'The bronze statue on top of Bethesda Fountain is the Angel of the Waters, unveiled in 1873. Its sculptor, Emma Stebbins, was the first woman to receive a commission for a major public work of art in New York City. The angel celebrates the Croton Aqueduct, which brought clean water to the city in 1842. The tiled arcade under the terrace is one of the most beautiful ceilings in the city. Take a look on your way back.',
      },
      {
        id: 'heart-bow',
        title: 'Bow Bridge',
        at: p(40.7758, -73.9718),
        short:
          'This is Bow Bridge, a cast iron bridge completed in 1862 and named for its curve, like the bow of a violin. It has appeared in countless films.',
        long:
          'This is Bow Bridge, completed in 1862 and designed by Calvert Vaux and Jacob Wrey Mould. It is made of cast iron and named for its graceful curve, like the bow of a violin or an archer. It crosses the Lake and connects the busy south of the park with the Ramble, a deliberately wild woodland. It has been in dozens of films, and many marriage proposals.',
      },
      {
        id: 'heart-belvedere',
        title: 'Belvedere Castle',
        at: p(40.7794, -73.9691),
        short:
          "Belvedere Castle sits on Vista Rock, the second highest point in the park. Since 1919 it has been home to the weather station behind Central Park's official readings.",
        long:
          'Up on the rocks is Belvedere Castle. Belvedere means beautiful view in Italian. Calvert Vaux designed it as a lookout, a castle built purely for fun. Since 1919 it has housed a weather station, and when you hear the temperature in Central Park on the news, the readings come from instruments near here. Climb it someday. The view over Turtle Pond and the Great Lawn is worth it.',
      },
      {
        id: 'heart-lawn',
        title: 'The Great Lawn',
        at: p(40.7813, -73.9665),
        short:
          'The Great Lawn was once a reservoir. It was drained in the 1930s and filled in. In 1981 about half a million people sat here for Simon and Garfunkel.',
        long:
          'This huge open field was once water. The original receiving reservoir sat here until it was drained in the 1930s and filled in. It became the Great Lawn, one of the most famous concert grounds in the world. In 1981 about half a million people filled it for a free reunion concert by Simon and Garfunkel. Today it is ball fields, picnics, and the Metropolitan Opera on summer nights.',
      },
      {
        id: 'heart-needle',
        title: "Cleopatra's Needle",
        at: p(40.7795, -73.9654),
        short:
          "Cleopatra's Needle is about 3,500 years old, the oldest outdoor monument in New York. It was carved for the pharaoh Thutmose the Third and arrived here in 1881.",
        long:
          "This obelisk is Cleopatra's Needle, and it is about 3,500 years old. It was carved in Egypt for the pharaoh Thutmose the Third, more than a thousand years before Cleopatra was born. It came to New York in 1881. Moving it took months: it was shipped across the ocean, rolled through the streets on cannonballs, and lifted into place right here. Look for the bronze crabs at its base.",
      },
      {
        id: 'heart-cat',
        title: 'Still Hunt',
        at: p(40.7762, -73.9676),
        short:
          'Look up at the rocks for Still Hunt, a bronze panther by Edward Kemeys from 1883, crouched above the drive and ready to pounce.',
        long:
          'Look up at the rocks for a bronze panther, ready to pounce. It is called Still Hunt, made by Edward Kemeys and placed here in 1883. He set it low and half hidden among the rocks so it would surprise people. That is why this stretch is known as Cat Hill. One more turn and you are back at Bethesda.',
      },
    ],
  },
];

export function getRoute(id: string | undefined): Route | undefined {
  return ROUTES.find((r) => r.id === id);
}
