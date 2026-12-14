// Coordinates in the original 1860 x 846 photograph, y increasing downwards.
// Quadratic control points place the light paths above the rooftops.
struct Point { float x, y; };
constexpr Point hubs[] = {
    {-60,749}, {264,584}, {442,722}, {612,532}, {750,651}, {842,437},
    {940,572}, {1053,772}, {1120,466}, {1237,573}, {1330,469}, {1434,646},
    {1615,803}, {1630,511}, {1775,406}, {1816,678}, {2030,539}, {1960,762},
    {1553,438}, {733,861}, {1230,417}, {1378,903}, {1020,494}
};
struct Link { int a, b; float lift; int cycles; };
constexpr Link links[] = {
    {0,2,105,3}, {1,3,86,3}, {2,4,88,4}, {3,5,52,3}, {4,5,47,4},
    {4,6,51,4}, {5,8,60,3}, {6,8,62,3}, {6,9,91,4}, {6,7,35,3},
    {7,9,65,4}, {7,11,138,3}, {7,19,60,4}, {8,9,35,5}, {8,10,42,4},
    {9,10,28,4}, {9,11,41,4}, {10,13,55,4}, {11,12,32,3}, {11,13,69,3},
    {11,15,106,3}, {12,15,77,3}, {13,14,33,4}, {13,15,59,4}, {14,16,52,3},
    {14,15,20,4}, {15,17,34,4}, {18,14,77,4}, {18,13,22,4}, {20,18,67,4},
    {20,8,26,4}, {20,10,18,5}, {19,6,45,3}, {21,11,30,3}, {9,14,114,2},
    {16,11,183,3}, {22,8,30,5}, {22,5,34,4}, {18,10,40,3}, {4,7,101,3}
};
constexpr int routes = sizeof(links)/sizeof(Link);
constexpr int steps = 64;
constexpr int trail = 25;
constexpr int count = sizeof(hubs)/sizeof(Point);
struct Light { float x, y, size, energy; };
static Point tracks[routes][steps+1];
static Light lights[count+routes*trail];

Point at(Link link, float t) {
    Point a = hubs[link.a], b = hubs[link.b];
    return { a.x+(b.x-a.x)*t, a.y+(b.y-a.y)*t-4*t*(1-t)*link.lift };
}

extern "C" {
int route_count() { return routes; }
int samples() { return steps+1; }
int light_count() { return count+routes*trail; }

Point* init() {
    for (int i=0; i<routes; ++i)
        for (int j=0; j<=steps; ++j)
            tracks[i][j] = at(links[i], float(j)/steps);
    return tracks[0];
}

// A periodic travelling pulse brightens a hub as a packet arrives.
Light* frame(float phase) {
    for (int i=0; i<count; ++i) {
        const Point p=hubs[i];
        lights[i]={p.x,p.y,30+p.y*.04f,.78f};
    }
    Light* light=lights+count;
    for (int i=0; i<routes; ++i) {
        Link link=links[i];
        float head=phase*link.cycles + i*.618034f;
        head-=int(head);
        if (head>.9f) lights[link.b].energy += (head-.9f)*6;
        if (head<.1f) lights[link.a].energy += (.1f-head)*6;
        for (int j=0; j<trail; ++j) {
            float t=head-.004f*j;
            if (t<0) t+=1;
            Point p=at(link,t);
            float fade=1-float(j)/trail;
            *light++={p.x,p.y, j==0 ? 22.f : 3.f+6.f*fade, fade*fade};
        }
    }
    return lights;
}
}
