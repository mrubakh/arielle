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
          'Welcome to Prospect Park. Frederick Law Olmsted and Calvert Vaux designed it right after Central Park, and many people think they got it even better the second time. The arch behind you honors the Union soldiers and sailors of the Civil War.',
        long:
          'Welcome to Prospect Park. After Central Park, Frederick Law Olmsted and Calvert Vaux were hired to build a park for Brooklyn, which was still its own city. Work began in the 1860s, and with fewer roads cutting across it, many people think they got it even better the second time. The huge arch behind you, at Grand Army Plaza, is the Soldiers and Sailors Arch, dedicated in 1892 to the Union forces of the Civil War. Its architect, John Duncan, also designed Grant’s Tomb.',
      },
      {
        id: 'pp-meadow',
        title: 'The Long Meadow',
        at: prospectPath[2],
        short:
          'Off to your left is the Long Meadow, about ninety acres of open lawn. It runs for nearly a mile, which makes it one of the longest meadows in any American city park.',
        long:
          'Off to your left is the Long Meadow, about ninety acres of rolling lawn that runs for nearly a mile. Olmsted and Vaux shaped it so you can never quite see the far end, which makes it feel even bigger than it is. For years a flock of sheep kept the grass short, with a shepherd to watch over them. Today it belongs to dogs, picnics and pickup soccer, and on a summer weekend it is the backyard of half of Brooklyn.',
      },
      {
        id: 'pp-litchfield',
        title: 'Litchfield Villa',
        at: prospectPath[4],
        short:
          'Just up the slope on your right is Litchfield Villa, an Italian-style mansion from 1857. It was here before the park, and today it is the Brooklyn office of the Parks Department.',
        long:
          'Just up the slope on your right is Litchfield Villa, built in 1857 for Edwin Litchfield, a railroad and real estate man who owned much of this land. The architect, Alexander Jackson Davis, gave it towers and arches in the style of an Italian country house. When the city bought the land for the park, the villa stayed. Today it is the Brooklyn headquarters of the Parks Department, so the people who mow the Long Meadow work right here.',
      },
      {
        id: 'pp-lake',
        title: 'The Lake and the Peristyle',
        at: prospectPath[13],
        short:
          'The water on your left is the Lake, about sixty acres and dug entirely by hand. The columned shelter by the shore is the Peristyle, designed by McKim, Mead and White.',
        long:
          'The water on your left is the Lake, about sixty acres and dug entirely by hand. It is the only lake in Brooklyn. Near the shore stands the Peristyle, a shelter ringed with tall columns, designed by McKim, Mead and White, the firm behind the old Penn Station. It was built in the early 1900s as a place to rest out of the sun, and it has looked over the water ever since. This flat stretch along the south end is a good spot to settle into your pace.',
      },
      {
        id: 'pp-lefferts',
        title: 'Lefferts Historic House',
        at: prospectPath[17],
        short:
          'Over to your right is Lefferts Historic House, a Dutch farmhouse from the 1780s. It was moved into the park in 1918 to save it from demolition.',
        long:
          'Over to your right is Lefferts Historic House. The Lefferts family farmed in Flatbush for generations. Their first house was burned during the Revolutionary War, and they built this one in the 1780s with a sloping Dutch roof and a long front porch. In 1918 the family gave it to the city, and it was rolled into the park to save it from demolition. It is now a small museum where kids can try out farm life in old Brooklyn.',
      },
      {
        id: 'pp-battle',
        title: 'Battle Pass',
        at: prospectPath[18],
        short:
          'You are running through Battle Pass. In August 1776, American troops guarded this gap in the hills against the British, in the Battle of Brooklyn, the biggest battle of the Revolutionary War.',
        long:
          'You are running through Battle Pass. In August 1776, George Washington’s army tried to hold the ridge that runs through this park against the British, in the Battle of Brooklyn, the largest battle of the whole Revolutionary War. Americans cut down a huge old oak to block this road. But the British marched around the far end of the ridge at night and surprised them from behind. The Americans lost the battle, then escaped across the East River in fog a few nights later, and the war went on.',
      },
      {
        id: 'pp-hill',
        title: 'The hill home',
        at: prospectPath[20],
        short:
          'This is the hill. It climbs most of the way back to Grand Army Plaza, and every Brooklyn runner knows it. Shorten your stride and stay tall.',
        long:
          'This is the hill. It climbs most of the way back to Grand Army Plaza, and every Brooklyn runner knows it by heart. The Brooklyn Half Marathon has started near here for years, with a lap of this park before heading south to the boardwalk at Coney Island. Shorten your stride, stay tall, and let your arms do some work. The arch will be in sight before you know it.',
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
          'You are starting at Pier A, built in the 1880s for the harbor police and fire boats. Its clock tower was dedicated in 1919 as one of the first World War One memorials in the country. Look south for the Statue of Liberty.',
        long:
          'You are starting at Pier A, one of the oldest piers left in Manhattan. It was built in the 1880s for the harbor police and later housed the fire department’s boats. In 1919 its clock tower was dedicated to the soldiers of World War One, one of the first such memorials in the country. Before you head north, look out past the water. That is the Statue of Liberty.',
      },
      {
        id: 'gw-landfill',
        title: 'A neighborhood made of dirt',
        at: greenwayPath[3],
        short:
          'Everything on your right is landfill. Battery Park City sits on ground that used to be river, built partly from earth dug out for the original World Trade Center.',
        long:
          'Everything on your right is landfill. Fifty years ago, this was open river. When crews dug the foundations for the original World Trade Center in the late 1960s, they moved more than a million cubic yards of earth and rock. Much of it was dumped here, behind a wall in the Hudson, along with sand dredged from the harbor. Today about ninety acres of apartments, parks and marinas, called Battery Park City, stand on top of it.',
      },
      {
        id: 'gw-highway',
        title: 'The highway that fell down',
        at: greenwayPath[6],
        short:
          'The road beside you replaced an elevated highway. In 1973 part of it collapsed under a dump truck, and after years of fighting, the waterfront became this park instead.',
        long:
          'The busy road beside you has a strange history. For decades an elevated highway ran along here, high above the piers. In 1973 a section near Gansevoort Street collapsed under a dump truck, and the whole thing was shut down. A plan called Westway would have buried a new highway in landfill, but it was fought in court for years and dropped in 1985. Instead, the state and city created Hudson River Park, and the old piers became the lawns and paths you are running on.',
      },
      {
        id: 'gw-pier40',
        title: 'Pier 40',
        at: greenwayPath[7],
        short:
          'The giant square building on the water is Pier 40. It opened in the 1960s for Holland America ocean liners, and now it holds soccer fields on its roof.',
        long:
          'The giant square building out on the water is Pier 40, at the foot of Houston Street. It opened in the early 1960s as a terminal for Holland America ocean liners, just as jet planes were stealing their passengers. Within a couple of decades the ships were gone. Today the pier is mostly a parking garage, with sports fields in its middle and on its roof, where kids from all over the city play soccer and baseball over the river.',
      },
      {
        id: 'gw-pier54',
        title: 'The Titanic survivors',
        at: greenwayPath[10],
        short:
          'The island of tulip-shaped columns is Little Island, built where Pier 54 stood. In April 1912 the ship Carpathia docked here with the survivors of the Titanic.',
        long:
          'The floating garden on tulip-shaped columns is Little Island, opened in 2021. It sits where Pier 54 used to be, the Cunard Line pier. On a rainy night in April 1912, the ship Carpathia docked here carrying about seven hundred survivors of the Titanic, while crowds waited in silence. Three years later, the Lusitania left from this same pier on her final voyage. Only the old steel entrance arch of Pier 54 survives, just inland from the island.',
      },
      {
        id: 'gw-chelsea',
        title: 'Chelsea Piers',
        at: greenwayPath[11],
        short:
          'Chelsea Piers was built in 1910 for the largest ocean liners in the world. The Titanic was meant to dock here. Today it is a giant sports complex.',
        long:
          'This long row of buildings is Chelsea Piers, finished in 1910 for the biggest ocean liners in the world, from the White Star and Cunard lines. The Titanic was headed here when she sank. As ships grew even larger, they moved north to longer piers, and these slowly fell apart. In the 1990s they were rebuilt as a sports complex, with ice rinks, a golf driving range and climbing walls where the luggage halls used to be.',
      },
      {
        id: 'gw-intrepid',
        title: 'The Intrepid',
        at: greenwayPath[15],
        short:
          'That aircraft carrier is the Intrepid. It fought in World War Two, picked up astronauts from the sea in the 1960s, and has been a museum here since 1982. Nice run.',
        long:
          'That huge gray ship is the Intrepid, an aircraft carrier launched in 1943. She survived kamikaze attacks in the Pacific, and in the 1960s she plucked astronauts out of the ocean after their space flights. Since 1982 she has been a museum, with fighter jets on deck and the space shuttle Enterprise in a pavilion up top. This is the end of the route. Four miles along the river, from the Battery to here. Nice run.',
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
          'This is the start of the New York City Marathon, at Fort Wadsworth on Staten Island. A cannon fires, Frank Sinatra sings New York, New York, and tens of thousands of runners climb onto the Verrazzano-Narrows Bridge. When it opened in 1964, its main span was the longest of any suspension bridge on earth. The first mile is the steepest climb of the whole race, so take it easy. Look left for the Manhattan skyline, where you are headed.',
      },
      {
        id: 'nycm-brooklyn',
        title: 'Welcome to Brooklyn',
        at: marathonPath[3],
        short:
          'Welcome to Brooklyn. This is Fourth Avenue, a long straight road through Bay Ridge and Sunset Park, and the crowds here are some of the loudest of the day.',
        long:
          'Welcome to Brooklyn, the borough where you will spend almost half the race. This is Fourth Avenue, a long, straight, slightly rolling road that carries you north through Bay Ridge and Sunset Park for miles. Bands play on the corners, and people bring their own signs, speakers and cowbells. It is easy to get excited here and run too fast. Smile, wave, and keep it steady. There is a long way to go.',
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
          'You have turned onto Lafayette Avenue through Fort Greene and Clinton Hill. The road narrows and the crowds close in. This is one of the best stretches of the race.',
        long:
          'You have passed the Barclays Center and turned onto Lafayette Avenue, through Fort Greene and Clinton Hill. The road narrows, the brownstones close in, and the crowds stand just a few feet away, close enough for high fives. Many runners say this is their favorite part of the race. You are around mile nine. Enjoy it, and save some energy for later.',
      },
      {
        id: 'nycm-williamsburg',
        title: 'Williamsburg',
        at: marathonPath[13],
        short:
          'This is Bedford Avenue in Williamsburg. The first part runs through a quiet Hasidic neighborhood, then the noise comes back as you head north toward Greenpoint.',
        long:
          'This is Bedford Avenue in Williamsburg. The first stretch runs through a Hasidic Jewish neighborhood, where the sidewalks are calmer and many people simply go about their day. It is a good moment to check in with your body and your pace. Then the music comes back, louder than before, as you run north through the bars and cafes of hip Williamsburg and on into Greenpoint, the old Polish neighborhood.',
      },
      {
        id: 'nycm-pulaski',
        title: 'Halfway',
        at: marathonPath[19],
        short:
          'This is the Pulaski Bridge, over Newtown Creek into Queens, and the halfway point of the race. Thirteen point one miles down. Same again to go.',
        long:
          'This is the Pulaski Bridge, crossing Newtown Creek from Brooklyn into Queens, and right about here is the halfway mark. Thirteen point one miles down, the same to go. Check your watch against your plan. If you feel good, hold back a little longer. If you are hurting, that is normal, and the next few miles through Long Island City are short and full of cheering before the big quiet bridge.',
      },
      {
        id: 'nycm-queensboro',
        title: 'The quiet bridge',
        at: marathonPath[25],
        short:
          'This is the Queensboro Bridge. Runners take the lower level, where no spectators are allowed, so all you hear is breathing and footsteps. Then comes First Avenue.',
        long:
          'This is the Queensboro Bridge, opened in 1909, and made famous by a Simon and Garfunkel song about the Fifty Ninth Street Bridge. Runners cross on the lower level, where no spectators are allowed. After miles of noise, it suddenly goes quiet. All you hear is breathing and footsteps, and it is a long, slow climb. Stay patient. At the far end, the ramp curves down onto First Avenue, and the sound of the crowd hits you like a wave.',
      },
      {
        id: 'nycm-first',
        title: 'First Avenue',
        at: marathonPath[29],
        short:
          'This is First Avenue, a wide road packed with crowds for more than three miles. It is the loudest stretch of the race. Do not let it pull you too fast.',
        long:
          'This is First Avenue. It is wide and straight, and for more than three miles the crowds stand five and six deep on both sides. Friends and families wait here because it is easy to reach, so this is where many runners finally spot their people. It is the loudest part of the whole race, and the energy makes it very easy to speed up. Enjoy it, but keep your pace honest. The hardest miles are still ahead.',
      },
      {
        id: 'nycm-bronx',
        title: 'The Bronx',
        at: marathonPath[33],
        short:
          'You have crossed the Willis Avenue Bridge into the Bronx, around mile twenty. You only spend about a mile here, and this is often where the wall shows up.',
        long:
          'You have crossed the Willis Avenue Bridge into the Bronx, right around mile twenty. You only spend about a mile in this borough, but it is a famous one. Twenty miles is where many runners hit the wall, when the body runs low on stored energy. The crowds here know it, and they cheer extra loud. Take a gel or a drink if you have one, and think about one bridge at a time.',
      },
      {
        id: 'nycm-harlem',
        title: 'Harlem',
        at: marathonPath[38],
        short:
          'Back in Manhattan, you are running through Harlem and around Marcus Garvey Park. Gospel choirs and drummers line this stretch. Five miles to go.',
        long:
          'Back over the Madison Avenue Bridge, you are in Manhattan for good, running down through Harlem and around Marcus Garvey Park. This is one of the warmest welcomes of the day, with gospel choirs, drum lines and whole families on the curb. You have about five miles to go. Fifth Avenue is just ahead, and it climbs gently for a long time, so use the energy here.',
      },
      {
        id: 'nycm-fifth',
        title: 'Fifth Avenue',
        at: marathonPath[40],
        short:
          'This is the Fifth Avenue hill, a long, gradual climb beside Central Park. It is not steep, but at mile twenty three it feels like a mountain. You are almost in the park.',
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
