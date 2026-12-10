using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Imaging;
using System.Globalization;
using System.IO;
using System.IO.Compression;
using System.Text;
using System.Threading.Tasks;

namespace BionicShelfGenerator
{
    public static class MeshGenerator3D
    {
        public static readonly int[,] TriTable = new int[256, 16] {
            {-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},{0,8,3,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},
            {0,1,9,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},{1,8,3,9,8,1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},
            {1,2,10,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},{0,8,3,1,2,10,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},
            {9,2,10,0,2,9,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},{2,8,3,2,10,8,10,9,8,-1,-1,-1,-1,-1,-1,-1},
            {3,11,2,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},{0,11,2,8,11,0,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},
            {1,9,0,2,3,11,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},{1,11,2,1,9,11,9,8,11,-1,-1,-1,-1,-1,-1,-1},
            {3,10,1,11,10,3,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},{0,10,1,0,8,10,8,11,10,-1,-1,-1,-1,-1,-1,-1},
            {3,9,0,3,11,9,11,10,9,-1,-1,-1,-1,-1,-1,-1},{9,8,10,10,8,11,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},
            {4,7,8,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},{4,3,0,7,3,4,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},
            {0,1,9,8,4,7,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},{4,1,9,4,7,1,7,3,1,-1,-1,-1,-1,-1,-1,-1},
            {1,2,10,8,4,7,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},{3,4,7,3,0,4,1,2,10,-1,-1,-1,-1,-1,-1,-1},
            {9,2,10,9,0,2,8,4,7,-1,-1,-1,-1,-1,-1,-1},{2,10,9,2,9,7,2,7,3,7,9,4,-1,-1,-1,-1},
            {8,4,7,3,11,2,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},{11,4,7,11,2,4,2,0,4,-1,-1,-1,-1,-1,-1,-1},
            {9,0,1,8,4,7,2,3,11,-1,-1,-1,-1,-1,-1,-1},{4,7,11,9,4,11,9,11,2,9,2,1,-1,-1,-1,-1},
            {3,10,1,3,11,10,7,8,4,-1,-1,-1,-1,-1,-1,-1},{1,11,10,1,4,11,1,0,4,7,11,4,-1,-1,-1,-1},
            {4,7,8,9,0,11,9,11,10,11,0,3,-1,-1,-1,-1},{4,7,11,4,11,9,9,11,10,-1,-1,-1,-1,-1,-1,-1},
            {9,5,4,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},{9,5,4,0,8,3,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},
            {0,5,4,1,5,0,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},{8,5,4,8,3,5,3,1,5,-1,-1,-1,-1,-1,-1,-1},
            {1,2,10,9,5,4,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},{3,0,8,1,2,10,4,9,5,-1,-1,-1,-1,-1,-1,-1},
            {5,2,10,5,4,2,4,0,2,-1,-1,-1,-1,-1,-1,-1},{2,10,5,3,2,5,3,5,4,3,4,8,-1,-1,-1,-1},
            {9,5,4,2,3,11,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},{0,11,2,0,8,11,4,9,5,-1,-1,-1,-1,-1,-1,-1},
            {0,5,4,0,1,5,2,3,11,-1,-1,-1,-1,-1,-1,-1},{2,1,5,2,5,8,2,8,11,4,8,5,-1,-1,-1,-1},
            {10,3,11,10,1,3,9,5,4,-1,-1,-1,-1,-1,-1,-1},{4,9,5,0,8,1,8,10,1,8,11,10,-1,-1,-1,-1},
            {5,4,0,5,0,11,5,11,10,11,0,3,-1,-1,-1,-1},{5,4,8,5,8,10,10,8,11,-1,-1,-1,-1,-1,-1,-1},
            {9,7,8,5,7,9,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},{9,3,0,9,5,3,5,7,3,-1,-1,-1,-1,-1,-1,-1},
            {0,7,8,0,1,7,1,5,7,-1,-1,-1,-1,-1,-1,-1},{1,5,3,3,5,7,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},
            {9,7,8,9,5,7,10,1,2,-1,-1,-1,-1,-1,-1,-1},{10,1,2,9,5,0,5,3,0,5,7,3,-1,-1,-1,-1},
            {8,0,2,8,2,5,8,5,7,10,5,2,-1,-1,-1,-1},{2,10,5,2,5,3,3,5,7,-1,-1,-1,-1,-1,-1,-1},
            {7,9,5,7,8,9,3,11,2,-1,-1,-1,-1,-1,-1,-1},{9,5,7,9,7,2,9,2,0,2,7,11,-1,-1,-1,-1},
            {2,3,11,0,1,8,1,7,8,1,5,7,-1,-1,-1,-1},{11,2,1,11,1,7,7,1,5,-1,-1,-1,-1,-1,-1,-1},
            {9,5,8,8,5,7,10,1,3,10,3,11,-1,-1,-1,-1},{5,7,0,5,0,9,7,11,0,1,0,10,11,10,0,-1},
            {11,10,0,11,0,3,10,5,0,8,0,7,5,7,0,-1},{11,10,5,7,11,5,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},
            {10,6,5,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},{0,8,3,5,10,6,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},
            {9,0,1,5,10,6,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},{1,8,3,1,9,8,5,10,6,-1,-1,-1,-1,-1,-1,-1},
            {1,6,5,2,6,1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},{1,6,5,1,2,6,3,0,8,-1,-1,-1,-1,-1,-1,-1},
            {9,6,5,9,0,6,0,2,6,-1,-1,-1,-1,-1,-1,-1},{5,9,8,5,8,2,5,2,6,3,2,8,-1,-1,-1,-1},
            {2,3,11,10,6,5,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},{11,0,8,11,2,0,10,6,5,-1,-1,-1,-1,-1,-1,-1},
            {0,1,9,2,3,11,5,10,6,-1,-1,-1,-1,-1,-1,-1},{5,10,6,1,9,2,9,11,2,9,8,11,-1,-1,-1,-1},
            {6,3,11,6,5,3,5,1,3,-1,-1,-1,-1,-1,-1,-1},{0,8,11,0,11,5,0,5,1,5,11,6,-1,-1,-1,-1},
            {3,11,6,0,3,6,0,6,5,0,5,9,-1,-1,-1,-1},{6,5,9,6,9,11,11,9,8,-1,-1,-1,-1,-1,-1,-1},
            {5,10,6,4,7,8,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},{4,3,0,4,7,3,6,5,10,-1,-1,-1,-1,-1,-1,-1},
            {1,9,0,5,10,6,8,4,7,-1,-1,-1,-1,-1,-1,-1},{10,6,5,1,9,7,1,7,3,7,9,4,-1,-1,-1,-1},
            {6,1,2,6,5,1,4,7,8,-1,-1,-1,-1,-1,-1,-1},{1,2,5,5,2,6,3,0,4,3,4,7,-1,-1,-1,-1},
            {8,4,7,9,0,5,0,6,5,0,2,6,-1,-1,-1,-1},{7,3,9,7,9,4,3,2,9,5,9,6,2,6,9,-1},
            {3,11,2,7,8,4,10,6,5,-1,-1,-1,-1,-1,-1,-1},{5,10,6,4,7,2,4,2,0,2,7,11,-1,-1,-1,-1},
            {0,1,9,4,7,8,2,3,11,5,10,6,-1,-1,-1,-1},{9,2,1,9,11,2,9,4,11,7,11,4,5,10,6,-1},
            {8,4,7,3,11,5,3,5,1,5,11,6,-1,-1,-1,-1},{5,1,11,5,11,6,1,0,11,7,11,4,0,4,11,-1},
            {0,5,9,0,6,5,0,3,6,11,6,3,8,4,7,-1},{6,5,9,6,9,11,4,7,9,7,11,9,-1,-1,-1,-1},
            {10,4,9,6,4,10,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},{4,10,6,4,9,10,0,8,3,-1,-1,-1,-1,-1,-1,-1},
            {10,0,1,10,6,0,6,4,0,-1,-1,-1,-1,-1,-1,-1},{8,3,1,8,1,6,8,6,4,6,1,10,-1,-1,-1,-1},
            {1,4,9,1,2,4,2,6,4,-1,-1,-1,-1,-1,-1,-1},{3,0,8,1,2,9,2,4,9,2,6,4,-1,-1,-1,-1},
            {0,2,4,4,2,6,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},{8,3,2,8,2,4,4,2,6,-1,-1,-1,-1,-1,-1,-1},
            {10,4,9,10,6,4,11,2,3,-1,-1,-1,-1,-1,-1,-1},{0,8,2,2,8,11,4,9,10,4,10,6,-1,-1,-1,-1},
            {3,11,2,0,1,6,0,6,4,6,1,10,-1,-1,-1,-1},{6,4,1,6,1,10,4,8,1,2,1,11,8,11,1,-1},
            {9,6,4,9,3,6,9,1,3,11,6,3,-1,-1,-1,-1},{8,11,1,8,1,0,11,6,1,9,1,4,6,4,1,-1},
            {3,11,6,3,6,0,0,6,4,-1,-1,-1,-1,-1,-1,-1},{6,4,8,11,6,8,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},
            {7,10,6,7,8,10,8,9,10,-1,-1,-1,-1,-1,-1,-1},{0,7,3,0,10,7,0,9,10,6,7,10,-1,-1,-1,-1},
            {10,6,7,1,10,7,1,7,8,1,8,0,-1,-1,-1,-1},{10,6,7,10,7,1,1,7,3,-1,-1,-1,-1,-1,-1,-1},
            {1,2,6,1,6,8,1,8,9,8,6,7,-1,-1,-1,-1},{2,6,9,2,9,1,6,7,9,0,9,3,7,3,9,-1},
            {7,8,0,7,0,6,6,0,2,-1,-1,-1,-1,-1,-1,-1},{7,3,2,6,7,2,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},
            {2,3,11,10,6,8,10,8,9,8,6,7,-1,-1,-1,-1},{2,0,7,2,7,11,0,9,7,6,7,10,9,10,7,-1},
            {1,8,0,1,7,8,1,10,7,6,7,10,2,3,11,-1},{11,2,1,11,1,7,10,6,1,6,7,1,-1,-1,-1,-1},
            {8,9,6,8,6,7,9,1,6,11,6,3,1,3,6,-1},{0,9,1,11,6,7,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},
            {7,8,0,7,0,6,3,11,0,11,6,0,-1,-1,-1,-1},{7,11,6,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},
            {7,6,11,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},{3,0,8,11,7,6,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},
            {0,1,9,11,7,6,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},{8,1,9,8,3,1,11,7,6,-1,-1,-1,-1,-1,-1,-1},
            {10,1,2,6,11,7,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},{1,2,10,3,0,8,6,11,7,-1,-1,-1,-1,-1,-1,-1},
            {2,9,0,2,10,9,6,11,7,-1,-1,-1,-1,-1,-1,-1},{6,11,7,2,10,3,10,8,3,10,9,8,-1,-1,-1,-1},
            {7,2,3,6,2,7,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},{7,0,8,7,6,0,6,2,0,-1,-1,-1,-1,-1,-1,-1},
            {2,7,6,2,3,7,0,1,9,-1,-1,-1,-1,-1,-1,-1},{1,6,2,1,8,6,1,9,8,8,7,6,-1,-1,-1,-1},
            {10,7,6,10,1,7,1,3,7,-1,-1,-1,-1,-1,-1,-1},{10,7,6,1,7,10,1,8,7,1,0,8,-1,-1,-1,-1},
            {0,3,7,0,7,10,0,10,9,6,10,7,-1,-1,-1,-1},{7,6,10,7,10,8,8,10,9,-1,-1,-1,-1,-1,-1,-1},
            {6,8,4,11,8,6,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},{3,6,11,3,0,6,0,4,6,-1,-1,-1,-1,-1,-1,-1},
            {8,6,11,8,4,6,9,0,1,-1,-1,-1,-1,-1,-1,-1},{9,4,6,9,6,3,9,3,1,11,3,6,-1,-1,-1,-1},
            {6,8,4,6,11,8,2,10,1,-1,-1,-1,-1,-1,-1,-1},{1,2,10,3,0,11,0,6,11,0,4,6,-1,-1,-1,-1},
            {4,11,8,4,6,11,0,2,9,2,10,9,-1,-1,-1,-1},{10,9,3,10,3,2,9,4,3,11,3,6,4,6,3,-1},
            {8,2,3,8,4,2,4,6,2,-1,-1,-1,-1,-1,-1,-1},{0,4,2,4,6,2,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},
            {1,9,0,2,3,4,2,4,6,4,3,8,-1,-1,-1,-1},{1,9,4,1,4,2,2,4,6,-1,-1,-1,-1,-1,-1,-1},
            {8,1,3,8,6,1,8,4,6,6,10,1,-1,-1,-1,-1},{10,1,0,10,0,6,6,0,4,-1,-1,-1,-1,-1,-1,-1},
            {4,6,3,4,3,8,6,10,3,0,3,9,10,9,3,-1},{10,9,4,6,10,4,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},
            {4,9,5,7,6,11,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},{0,8,3,4,9,5,11,7,6,-1,-1,-1,-1,-1,-1,-1},
            {5,0,1,5,4,0,7,6,11,-1,-1,-1,-1,-1,-1,-1},{11,7,6,8,3,4,3,5,4,3,1,5,-1,-1,-1,-1},
            {9,5,4,10,1,2,7,6,11,-1,-1,-1,-1,-1,-1,-1},{6,11,7,1,2,10,0,8,3,4,9,5,-1,-1,-1,-1},
            {7,6,11,5,4,10,4,2,10,4,0,2,-1,-1,-1,-1},{3,4,8,3,5,4,3,2,5,10,5,2,11,7,6,-1},
            {7,2,3,7,6,2,5,4,9,-1,-1,-1,-1,-1,-1,-1},{9,5,4,0,8,6,0,6,2,6,8,7,-1,-1,-1,-1},
            {3,6,2,3,7,6,1,5,0,5,4,0,-1,-1,-1,-1},{6,2,8,6,8,7,2,1,8,4,8,5,1,5,8,-1},
            {9,5,4,10,1,6,1,7,6,1,3,7,-1,-1,-1,-1},{1,6,10,1,7,6,1,0,7,8,7,0,9,5,4,-1},
            {4,0,10,4,10,5,0,3,10,6,10,7,3,7,10,-1},{7,6,10,7,10,8,5,4,10,4,8,10,-1,-1,-1,-1},
            {6,9,5,6,11,9,11,8,9,-1,-1,-1,-1,-1,-1,-1},{3,6,11,0,6,3,0,5,6,0,9,5,-1,-1,-1,-1},
            {0,11,8,0,5,11,0,1,5,5,6,11,-1,-1,-1,-1},{6,11,3,6,3,5,5,3,1,-1,-1,-1,-1,-1,-1,-1},
            {1,2,10,9,5,11,9,11,8,11,5,6,-1,-1,-1,-1},{0,11,3,0,6,11,0,9,6,5,6,9,1,2,10,-1},
            {11,8,5,11,5,6,8,0,5,10,5,2,0,2,5,-1},{6,11,3,6,3,5,2,10,3,10,5,3,-1,-1,-1,-1},
            {5,8,9,5,2,8,5,6,2,3,8,2,-1,-1,-1,-1},{9,5,6,9,6,0,0,6,2,-1,-1,-1,-1,-1,-1,-1},
            {1,5,8,1,8,0,5,6,8,3,8,2,6,2,8,-1},{1,5,6,2,1,6,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},
            {1,3,6,1,6,10,3,8,6,5,6,9,8,9,6,-1},{10,1,0,10,0,6,9,5,0,5,6,0,-1,-1,-1,-1},
            {0,3,8,5,6,10,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},{10,5,6,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},
            {11,5,10,7,5,11,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},{11,5,10,11,7,5,8,3,0,-1,-1,-1,-1,-1,-1,-1},
            {5,11,7,5,10,11,1,9,0,-1,-1,-1,-1,-1,-1,-1},{10,7,5,10,11,7,9,8,1,8,3,1,-1,-1,-1,-1},
            {11,1,2,11,7,1,7,5,1,-1,-1,-1,-1,-1,-1,-1},{0,8,3,1,2,7,1,7,5,7,2,11,-1,-1,-1,-1},
            {9,7,5,9,2,7,9,0,2,2,11,7,-1,-1,-1,-1},{7,5,2,7,2,11,5,9,2,3,2,8,9,8,2,-1},
            {2,5,10,2,3,5,3,7,5,-1,-1,-1,-1,-1,-1,-1},{8,2,0,8,5,2,8,7,5,10,2,5,-1,-1,-1,-1},
            {9,0,1,5,10,3,5,3,7,3,10,2,-1,-1,-1,-1},{9,8,2,9,2,1,8,7,2,10,2,5,7,5,2,-1},
            {1,3,5,3,7,5,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},{0,8,7,0,7,1,1,7,5,-1,-1,-1,-1,-1,-1,-1},
            {9,0,3,9,3,5,5,3,7,-1,-1,-1,-1,-1,-1,-1},{9,8,7,5,9,7,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},
            {5,8,4,5,10,8,10,11,8,-1,-1,-1,-1,-1,-1,-1},{5,0,4,5,11,0,5,10,11,11,3,0,-1,-1,-1,-1},
            {0,1,9,8,4,10,8,10,11,10,4,5,-1,-1,-1,-1},{10,11,4,10,4,5,11,3,4,9,4,1,3,1,4,-1},
            {2,5,1,2,8,5,2,11,8,4,5,8,-1,-1,-1,-1},{0,4,11,0,11,3,4,5,11,2,11,1,5,1,11,-1},
            {0,2,5,0,5,9,2,11,5,4,5,8,11,8,5,-1},{9,4,5,2,11,3,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},
            {2,5,10,3,5,2,3,4,5,3,8,4,-1,-1,-1,-1},{5,10,2,5,2,4,4,2,0,-1,-1,-1,-1,-1,-1,-1},
            {3,10,2,3,5,10,3,8,5,4,5,8,0,1,9,-1},{5,10,2,5,2,4,1,9,2,9,4,2,-1,-1,-1,-1},
            {8,4,5,8,5,3,3,5,1,-1,-1,-1,-1,-1,-1,-1},{0,4,5,1,0,5,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},
            {8,4,5,8,5,3,9,0,5,0,3,5,-1,-1,-1,-1},{9,4,5,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},
            {4,11,7,4,9,11,9,10,11,-1,-1,-1,-1,-1,-1,-1},{0,8,3,4,9,7,9,11,7,9,10,11,-1,-1,-1,-1},
            {1,10,11,1,11,4,1,4,0,7,4,11,-1,-1,-1,-1},{3,1,4,3,4,8,1,10,4,7,4,11,10,11,4,-1},
            {4,11,7,9,11,4,9,2,11,9,1,2,-1,-1,-1,-1},{9,7,4,9,11,7,9,1,11,2,11,1,0,8,3,-1},
            {11,7,4,11,4,2,2,4,0,-1,-1,-1,-1,-1,-1,-1},{11,7,4,11,4,2,8,3,4,3,2,4,-1,-1,-1,-1},
            {2,9,10,2,7,9,2,3,7,7,4,9,-1,-1,-1,-1},{9,10,7,9,7,4,10,2,7,8,7,0,2,0,7,-1},
            {3,7,10,3,10,2,7,4,10,1,10,0,4,0,10,-1},{1,10,2,8,7,4,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},
            {4,9,1,4,1,7,7,1,3,-1,-1,-1,-1,-1,-1,-1},{4,9,1,4,1,7,0,8,1,8,7,1,-1,-1,-1,-1},
            {4,0,3,7,4,3,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},{4,8,7,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},
            {9,10,8,10,11,8,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},{3,0,9,3,9,11,11,9,10,-1,-1,-1,-1,-1,-1,-1},
            {0,1,10,0,10,8,8,10,11,-1,-1,-1,-1,-1,-1,-1},{3,1,10,11,3,10,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},
            {1,2,11,1,11,9,9,11,8,-1,-1,-1,-1,-1,-1,-1},{3,0,9,3,9,11,1,2,9,2,11,9,-1,-1,-1,-1},
            {0,2,11,8,0,11,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},{3,2,11,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},
            {2,3,8,2,8,10,10,8,9,-1,-1,-1,-1,-1,-1,-1},{9,10,2,0,9,2,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},
            {2,3,8,2,8,10,0,1,8,1,10,8,-1,-1,-1,-1},{1,10,2,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},
            {1,3,8,9,1,8,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},{0,9,1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},
            {0,3,8,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1},{-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1}
        };

        public static void GenerateStl(BracketParams p, double step3D, string stlPath, string previewPng)
        {
            GenerateAll(p, step3D, stlPath, null, previewPng, null);
        }

        public static void GenerateAll(BracketParams p, double step3D, string stlPath, string threemfPath, string heroPng, string fourViewPng)
        {
            True3DBionicField field = new True3DBionicField(p);
            int nx, ny, nz;
            double minX, minY, minZ;
            float[] grid = field.BuildSymmetric3DGrid(step3D, out nx, out ny, out nz, out minX, out minY, out minZ);
            int strideZ = nx * ny;

            int[,] cOff = { {0,0,0},{1,0,0},{1,1,0},{0,1,0},{0,0,1},{1,0,1},{1,1,1},{0,1,1} };
            int[,] ePair = { {0,1},{1,2},{2,3},{3,0},{4,5},{5,6},{6,7},{7,4},{0,4},{1,5},{2,6},{3,7} };
            int[] eMask = new int[256];
            for (int c = 0; c < 256; c++)
            {
                int m = 0;
                for (int t = 0; t < 16 && TriTable[c, t] != -1; t++) m |= (1 << TriTable[c, t]);
                eMask[c] = m;
            }

            List<Vec3f> verts = new List<Vec3f>(220000);
            List<int> tris = new List<int>(1000000);
            Dictionary<long, int> edgeMap = new Dictionary<long, int>(400000);
            int[] vList = new int[12];
            float[] val = new float[8];

            for (int iz = 0; iz < nz - 1; iz++)
            {
                for (int iy = 0; iy < ny - 1; iy++)
                {
                    for (int ix = 0; ix < nx - 1; ix++)
                    {
                        int cIdx = 0;
                        for (int c = 0; c < 8; c++)
                        {
                            float v = grid[(iz + cOff[c, 2]) * strideZ + (iy + cOff[c, 1]) * nx + (ix + cOff[c, 0])];
                            val[c] = v;
                            if (v < 0.0f) cIdx |= (1 << c);
                        }
                        int em = eMask[cIdx];
                        if (em == 0) continue;

                        for (int e = 0; e < 12; e++)
                        {
                            if ((em & (1 << e)) == 0) continue;
                            int c0 = ePair[e, 0], c1 = ePair[e, 1];
                            int x0 = ix + cOff[c0, 0], y0 = iy + cOff[c0, 1], z0 = iz + cOff[c0, 2];
                            int x1 = ix + cOff[c1, 0], y1 = iy + cOff[c1, 1], z1 = iz + cOff[c1, 2];
                            int axis = (x0 != x1) ? 0 : ((y0 != y1) ? 1 : 2);
                            long key = (((long)Math.Min(z0, z1) * ny + Math.Min(y0, y1)) * nx + Math.Min(x0, x1)) * 3L + axis;

                            int vi;
                            if (!edgeMap.TryGetValue(key, out vi))
                            {
                                float denom = val[c0] - val[c1];
                                float mu = Math.Abs(denom) > 1e-7f ? Math.Max(0f, Math.Min(1f, val[c0] / denom)) : 0.5f;
                                vi = verts.Count;
                                verts.Add(new Vec3f(
                                    (float)(minX + (x0 + mu * (x1 - x0)) * step3D),
                                    (float)(minY + (y0 + mu * (y1 - y0)) * step3D),
                                    (float)(minZ + (z0 + mu * (z1 - z0)) * step3D)));
                                edgeMap[key] = vi;
                            }
                            vList[e] = vi;
                        }

                        for (int t = 0; TriTable[cIdx, t] != -1; t += 3)
                        {
                            int i0 = vList[TriTable[cIdx, t]], i1 = vList[TriTable[cIdx, t + 2]], i2 = vList[TriTable[cIdx, t + 1]];
                            if (i0 != i1 && i1 != i2 && i2 != i0) { tris.Add(i0); tris.Add(i1); tris.Add(i2); }
                        }
                    }
                }
            }

            int nv = verts.Count;
            List<int>[] adj = new List<int>[nv];
            for (int i = 0; i < nv; i++) adj[i] = new List<int>(6);
            for (int t = 0; t < tris.Count; t += 3)
            {
                int a = tris[t], b = tris[t + 1], c = tris[t + 2];
                if (!adj[a].Contains(b)) adj[a].Add(b); if (!adj[b].Contains(a)) adj[b].Add(a);
                if (!adj[b].Contains(c)) adj[b].Add(c); if (!adj[c].Contains(b)) adj[c].Add(b);
                if (!adj[c].Contains(a)) adj[c].Add(a); if (!adj[a].Contains(c)) adj[a].Add(c);
            }

            byte[] pin = new byte[nv];
            float fH = (float)p.H, fB = (float)p.BFlange;
            float snapTol = (float)Math.Max(0.16, step3D * 0.42);
            for (int i = 0; i < nv; i++)
            {
                Vec3f v = verts[i]; byte m = 0;
                if (Math.Abs(v.X) < snapTol) { m |= 1; v.X = 0f; }
                if (Math.Abs(v.Y - fH) < snapTol) { m |= 2; v.Y = fH; }
                if (Math.Abs(v.Z) < snapTol * 0.7f) { m |= 4; v.Z = 0f; }
                if (Math.Abs(v.Z - fB) < snapTol * 0.7f) { m |= 8; v.Z = fB; }
                verts[i] = v; pin[i] = m;
            }

            Vec3f[] tmpV = new Vec3f[nv];
            float[] wts = { 0.45f, -0.47f };
            for (int it = 0; it < 10; it++)
            {
                for (int pass = 0; pass < 2; pass++)
                {
                    float w = wts[pass];
                    Parallel.For(0, nv, i =>
                    {
                        var nb = adj[i]; byte pm = pin[i]; Vec3f cur = verts[i];
                        Vec3f avg = new Vec3f(0, 0, 0); int cnt = 0;
                        for (int k = 0; k < nb.Count; k++)
                        {
                            int j = nb[k];
                            if (pm != 0 && (pin[j] & pm) != pm) continue;
                            avg = avg + verts[j]; cnt++;
                        }
                        if (cnt < 2) { tmpV[i] = cur; return; }
                        Vec3f nxt = cur + (avg * (1f / cnt) - cur) * w;
                        if ((pm & 1) != 0) nxt.X = 0f;
                        if ((pm & 2) != 0) nxt.Y = fH;
                        if ((pm & 4) != 0) nxt.Z = 0f;
                        if ((pm & 8) != 0) nxt.Z = fB;
                        tmpV[i] = nxt;
                    });
                    for (int i = 0; i < nv; i++) verts[i] = tmpV[i];
                }
            }

            if (!string.IsNullOrWhiteSpace(stlPath))
                WriteBinaryStl(stlPath, verts, tris, p);

            if (!string.IsNullOrWhiteSpace(threemfPath))
                Write3mf(threemfPath, verts, tris);

            Dictionary<long, int> dEdges = new Dictionary<long, int>(tris.Count);
            double vol = 0.0;
            float bMinX = float.MaxValue, bMaxX = float.MinValue;
            float bMinY = float.MaxValue, bMaxY = float.MinValue;
            float bMinZ = float.MaxValue, bMaxZ = float.MinValue;
            for (int i = 0; i < nv; i++)
            {
                Vec3f v = verts[i];
                if (v.X < bMinX) bMinX = v.X; if (v.X > bMaxX) bMaxX = v.X;
                if (v.Y < bMinY) bMinY = v.Y; if (v.Y > bMaxY) bMaxY = v.Y;
                if (v.Z < bMinZ) bMinZ = v.Z; if (v.Z > bMaxZ) bMaxZ = v.Z;
            }
            for (int t = 0; t < tris.Count; t += 3)
            {
                int i0 = tris[t], i1 = tris[t + 1], i2 = tris[t + 2];
                long e0 = (long)i0 * nv + i1, e1 = (long)i1 * nv + i2, e2 = (long)i2 * nv + i0;
                dEdges[e0] = dEdges.ContainsKey(e0) ? dEdges[e0] + 1 : 1;
                dEdges[e1] = dEdges.ContainsKey(e1) ? dEdges[e1] + 1 : 1;
                dEdges[e2] = dEdges.ContainsKey(e2) ? dEdges[e2] + 1 : 1;
                vol += Vec3f.Dot(verts[i0], Vec3f.Cross(verts[i1], verts[i2])) / 6.0;
            }
            int bnd = 0, nonMan = 0;
            foreach (var kv in dEdges)
            {
                if (kv.Value != 1) nonMan++;
                long tw = (kv.Key % nv) * nv + (kv.Key / nv);
                if (!dEdges.ContainsKey(tw)) bnd++;
            }

            string tag = p.IsCompact() ? "compact" : (p.IsTopology() ? "topology" : "bionic");
            Console.WriteLine(string.Format(CultureInfo.InvariantCulture,
                "[v3.0:{0}] L={1}xH={2}xBFlange={3}mm ({4}) (BBox [{5:F2}..{6:F2}] x [{7:F2}..{8:F2}] x [{9:F2}..{10:F2}]) | Tris={11} | Watertight={12} (bnd={13},nm={14}) | Vol={15:F1}cm3",
                tag, p.L, p.H, p.BFlange, p.MirrorZ ? "R" : "L", bMinX, bMaxX, bMinY, bMaxY, bMinZ, bMaxZ, tris.Count / 3, (bnd == 0 && nonMan == 0), bnd, nonMan, vol / 1000.0));

            if (!string.IsNullOrWhiteSpace(heroPng) || !string.IsNullOrWhiteSpace(fourViewPng))
            {
                Vec3f[] vn = ComputeSmoothNormals(verts, tris);
                if (!string.IsNullOrWhiteSpace(heroPng))
                    RenderHero(ValidateOutputPath(heroPng, ".png"), verts, tris, vn, p);
                if (!string.IsNullOrWhiteSpace(fourViewPng))
                    RenderFourView(ValidateOutputPath(fourViewPng, ".png"), verts, tris, vn, p);
            }
        }

        private static string ValidateOutputPath(string path, string expectedExt)
        {
            if (string.IsNullOrWhiteSpace(path))
                throw new ArgumentException("Output path must not be empty.", "path");
            if (path.IndexOfAny(Path.GetInvalidPathChars()) >= 0)
                throw new ArgumentException("Output path contains invalid characters.", "path");
            string full = Path.GetFullPath(path);
            if (!string.Equals(Path.GetExtension(full), expectedExt, StringComparison.OrdinalIgnoreCase))
                throw new ArgumentException(string.Format("Output file must use '{0}' extension.", expectedExt), "path");
            string dir = Path.GetDirectoryName(full);
            if (string.IsNullOrEmpty(dir) || !Directory.Exists(dir))
                throw new DirectoryNotFoundException(string.Format("Target directory does not exist: {0}", dir));
            return full;
        }

        private static void WriteBinaryStl(string stlPath, List<Vec3f> verts, List<int> tris, BracketParams p)
        {
            string safePath = ValidateOutputPath(stlPath, ".stl");
            using (var fs = new FileStream(safePath, FileMode.Create, FileAccess.Write, FileShare.None, 65536))
            using (var bw = new BinaryWriter(fs))
            {
                byte[] hdr = new byte[80];
                string prefix = p.IsCompact() ? "Kompakt-Regalhalter" : (p.IsTopology() ? "Topologie-Regalhalter" : "Bionischer Regalhalter");
                byte[] txt = Encoding.ASCII.GetBytes(string.Format(CultureInfo.InvariantCulture,
                    "{0} v3.0 {1:F0}x{2:F0}x{3:F0}mm ({4} Side)", prefix, p.L, p.H, p.BFlange, p.MirrorZ ? "R" : "L"));
                Array.Copy(txt, hdr, Math.Min(txt.Length, 80));
                bw.Write(hdr);
                bw.Write((uint)(tris.Count / 3));
                for (int t = 0; t < tris.Count; t += 3)
                {
                    Vec3f a = verts[tris[t]], b = verts[tris[t + 1]], c = verts[tris[t + 2]];
                    Vec3f n = Vec3f.Cross(b - a, c - a).Normalized();
                    bw.Write(n.X); bw.Write(n.Y); bw.Write(n.Z);
                    bw.Write(a.X); bw.Write(a.Y); bw.Write(a.Z);
                    bw.Write(b.X); bw.Write(b.Y); bw.Write(b.Z);
                    bw.Write(c.X); bw.Write(c.Y); bw.Write(c.Z);
                    bw.Write((ushort)0);
                }
            }
        }

        private static void Write3mf(string threemfPath, List<Vec3f> verts, List<int> tris)
        {
            string safePath = ValidateOutputPath(threemfPath, ".3mf");
            if (File.Exists(safePath)) File.Delete(safePath);
            using (var fs = new FileStream(safePath, FileMode.Create, FileAccess.Write, FileShare.None))
            using (var zip = new ZipArchive(fs, ZipArchiveMode.Create))
            {
                ZipArchiveEntry ct = zip.CreateEntry("[Content_Types].xml", CompressionLevel.Optimal);
                using (var sw = new StreamWriter(ct.Open(), new UTF8Encoding(false)))
                {
                    sw.Write("<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n" +
                             "<Types xmlns=\"http://schemas.openxmlformats.org/package/2006/content-types\">\n" +
                             "  <Default Extension=\"rels\" ContentType=\"application/vnd.openxmlformats-package.relationships+xml\"/>\n" +
                             "  <Default Extension=\"model\" ContentType=\"application/vnd.ms-package.3dmanufacturing-3dmodel+xml\"/>\n" +
                             "</Types>\n");
                }

                ZipArchiveEntry rels = zip.CreateEntry("_rels/.rels", CompressionLevel.Optimal);
                using (var sw = new StreamWriter(rels.Open(), new UTF8Encoding(false)))
                {
                    sw.Write("<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n" +
                             "<Relationships xmlns=\"http://schemas.openxmlformats.org/package/2006/relationships\">\n" +
                             "  <Relationship Target=\"/3D/3dmodel.model\" Id=\"rel0\" Type=\"http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel\"/>\n" +
                             "</Relationships>\n");
                }

                ZipArchiveEntry mdl = zip.CreateEntry("3D/3dmodel.model", CompressionLevel.Optimal);
                using (var sw = new StreamWriter(mdl.Open(), new UTF8Encoding(false), 65536))
                {
                    sw.Write("<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n" +
                             "<model unit=\"millimeter\" xml:lang=\"en-US\" xmlns=\"http://schemas.microsoft.com/3dmanufacturing/core/2015/02\">\n" +
                             "  <metadata name=\"Title\">Bionischer Regalhalter v2.5</metadata>\n" +
                             "  <resources>\n" +
                             "    <object id=\"1\" type=\"model\">\n" +
                             "      <mesh>\n" +
                             "        <vertices>\n");
                    for (int i = 0; i < verts.Count; i++)
                    {
                        Vec3f v = verts[i];
                        sw.Write(string.Format(CultureInfo.InvariantCulture,
                            "          <vertex x=\"{0:F4}\" y=\"{1:F4}\" z=\"{2:F4}\"/>\n", v.X, v.Y, v.Z));
                    }
                    sw.Write("        </vertices>\n        <triangles>\n");
                    for (int t = 0; t < tris.Count; t += 3)
                    {
                        sw.Write(string.Format(CultureInfo.InvariantCulture,
                            "          <triangle v1=\"{0}\" v2=\"{1}\" v3=\"{2}\"/>\n", tris[t], tris[t + 1], tris[t + 2]));
                    }
                    sw.Write("        </triangles>\n      </mesh>\n    </object>\n  </resources>\n" +
                             "  <build>\n    <item objectid=\"1\"/>\n  </build>\n</model>\n");
                }
            }
        }

        private static Vec3f[] ComputeSmoothNormals(List<Vec3f> verts, List<int> tris)
        {
            Vec3f[] vn = new Vec3f[verts.Count];
            for (int t = 0; t < tris.Count; t += 3)
            {
                int i0 = tris[t], i1 = tris[t + 1], i2 = tris[t + 2];
                Vec3f fn = Vec3f.Cross(verts[i1] - verts[i0], verts[i2] - verts[i0]);
                vn[i0] = vn[i0] + fn; vn[i1] = vn[i1] + fn; vn[i2] = vn[i2] + fn;
            }
            for (int i = 0; i < vn.Length; i++) vn[i] = vn[i].Normalized();
            return vn;
        }

        private static void DrawSingleView(Bitmap bmp, float[] zbuf, int W, List<Vec3f> verts, List<int> tris, Vec3f[] vn,
            BracketParams p, int vx, int vy, int vw, int vh, float yawDeg, float pitchDeg, bool ortho, Vec3f ctr, float zoom)
        {
            float yaw = yawDeg * 0.01745329f, pitch = pitchDeg * 0.01745329f;
            float cy = (float)Math.Cos(yaw), sy = (float)Math.Sin(yaw);
            float cp = (float)Math.Cos(pitch), sp = (float)Math.Sin(pitch);
            Vec3f l1 = new Vec3f(-0.38f, 0.72f, 0.58f).Normalized();
            Vec3f l2 = new Vec3f(0.62f, -0.30f, 0.72f).Normalized();
            Vec3f l3 = new Vec3f(0.05f, -0.60f, 0.80f).Normalized();

            float fit = (float)Math.Min(vw / (p.L * 1.18), vh / (p.H * 1.18)) * zoom;
            float camD = 560f;

            for (int t = 0; t < tris.Count; t += 3)
            {
                int i0 = tris[t], i1 = tris[t + 1], i2 = tris[t + 2];
                Vec3f q0 = verts[i0] - ctr, q1 = verts[i1] - ctr, q2 = verts[i2] - ctr;

                Vec3f p0 = new Vec3f(q0.X * cy + q0.Z * sy, q0.Y * cp - (-q0.X * sy + q0.Z * cy) * sp, q0.Y * sp + (-q0.X * sy + q0.Z * cy) * cp);
                Vec3f p1 = new Vec3f(q1.X * cy + q1.Z * sy, q1.Y * cp - (-q1.X * sy + q1.Z * cy) * sp, q1.Y * sp + (-q1.X * sy + q1.Z * cy) * cp);
                Vec3f p2 = new Vec3f(q2.X * cy + q2.Z * sy, q2.Y * cp - (-q2.X * sy + q2.Z * cy) * sp, q2.Y * sp + (-q2.X * sy + q2.Z * cy) * cp);

                float d0 = camD - p0.Z, d1z = camD - p1.Z, d2z = camD - p2.Z;
                float sc0 = ortho ? fit : (fit * camD / Math.Max(60f, d0));
                float sc1 = ortho ? fit : (fit * camD / Math.Max(60f, d1z));
                float sc2 = ortho ? fit : (fit * camD / Math.Max(60f, d2z));

                Vec3f s0 = new Vec3f(vx + vw * 0.5f + p0.X * sc0, vy + vh * 0.5f - p0.Y * sc0, d0);
                Vec3f s1 = new Vec3f(vx + vw * 0.5f + p1.X * sc1, vy + vh * 0.5f - p1.Y * sc1, d1z);
                Vec3f s2 = new Vec3f(vx + vw * 0.5f + p2.X * sc2, vy + vh * 0.5f - p2.Y * sc2, d2z);

                float a2 = (s1.X - s0.X) * (s2.Y - s0.Y) - (s1.Y - s0.Y) * (s2.X - s0.X);
                if (a2 >= 0) continue;

                int xMin = Math.Max(vx, (int)Math.Floor(Math.Min(s0.X, Math.Min(s1.X, s2.X))));
                int xMax = Math.Min(vx + vw - 1, (int)Math.Ceiling(Math.Max(s0.X, Math.Max(s1.X, s2.X))));
                int yMin = Math.Max(vy, (int)Math.Floor(Math.Min(s0.Y, Math.Min(s1.Y, s2.Y))));
                int yMax = Math.Min(vy + vh - 1, (int)Math.Ceiling(Math.Max(s0.Y, Math.Max(s1.Y, s2.Y))));

                Vec3f vn0 = vn[i0], vn1 = vn[i1], vn2 = vn[i2];
                Vec3f n0 = new Vec3f(vn0.X * cy + vn0.Z * sy, vn0.Y * cp - (-vn0.X * sy + vn0.Z * cy) * sp, vn0.Y * sp + (-vn0.X * sy + vn0.Z * cy) * cp);
                Vec3f n1 = new Vec3f(vn1.X * cy + vn1.Z * sy, vn1.Y * cp - (-vn1.X * sy + vn1.Z * cy) * sp, vn1.Y * sp + (-vn1.X * sy + vn1.Z * cy) * cp);
                Vec3f n2 = new Vec3f(vn2.X * cy + vn2.Z * sy, vn2.Y * cp - (-vn2.X * sy + vn2.Z * cy) * sp, vn2.Y * sp + (-vn2.X * sy + vn2.Z * cy) * cp);

                float invA = 1f / a2;
                for (int py = yMin; py <= yMax; py++)
                {
                    float fy = py + 0.5f;
                    for (int px = xMin; px <= xMax; px++)
                    {
                        float fx = px + 0.5f;
                        float w0 = ((s1.X - fx) * (s2.Y - fy) - (s1.Y - fy) * (s2.X - fx)) * invA;
                        float w1 = ((s2.X - fx) * (s0.Y - fy) - (s2.Y - fy) * (s0.X - fx)) * invA;
                        float w2 = 1f - w0 - w1;
                        if (w0 < 0 || w1 < 0 || w2 < 0) continue;
                        float z = w0 * s0.Z + w1 * s1.Z + w2 * s2.Z;
                        int idx = py * W + px;
                        if (z < zbuf[idx])
                        {
                            zbuf[idx] = z;
                            Vec3f n = (n0 * w0 + n1 * w1 + n2 * w2).Normalized();
                            float df1 = Math.Max(0f, Vec3f.Dot(n, l1));
                            float df2 = Math.Max(0f, Vec3f.Dot(n, l2));
                            float df3 = Math.Max(0f, Vec3f.Dot(n, l3));
                            float spec1 = (float)Math.Pow(Math.Max(0f, Vec3f.Dot(n, (l1 + new Vec3f(0, 0, 1)).Normalized())), 24.0);
                            float spec2 = (float)Math.Pow(Math.Max(0f, Vec3f.Dot(n, (l2 + new Vec3f(0, 0, 1)).Normalized())), 18.0);
                            float rim = (float)Math.Pow(1.0 - Math.Max(0f, Math.Abs(n.Z)), 2.5) * 0.22f;
                            float sh = 0.20f + 0.56f * df1 + 0.26f * df2 + 0.16f * df3;
                            float spc = 98f * spec1 + 38f * spec2 + 75f * rim;
                            int cR = (int)Math.Min(255, 42 * sh + spc);
                            int cG = (int)Math.Min(255, 45 * sh + spc);
                            int cB = (int)Math.Min(255, 50 * sh + spc * 1.04f);
                            bmp.SetPixel(px, py, Color.FromArgb(cR, cG, cB));
                        }
                    }
                }
            }
        }

        private static void RenderHero(string pngPath, List<Vec3f> verts, List<int> tris, Vec3f[] vn, BracketParams p)
        {
            int W = 1024, H = 1024;
            Bitmap bmp = new Bitmap(W, H, PixelFormat.Format24bppRgb);
            float[] zbuf = new float[W * H];
            for (int i = 0; i < zbuf.Length; i++) zbuf[i] = float.MaxValue;
            using (Graphics g = Graphics.FromImage(bmp)) g.Clear(Color.FromArgb(236, 238, 242));
            Vec3f ctr = new Vec3f((float)(p.L * 0.46), (float)(p.H * 0.53), (float)(p.BFlange * 0.5));
            DrawSingleView(bmp, zbuf, W, verts, tris, vn, p, 24, 24, W - 48, H - 48, -24f, -7f, false, ctr, 1.02f);
            bmp.Save(pngPath, ImageFormat.Png);
            bmp.Dispose();
        }

        private static void RenderFourView(string pngPath, List<Vec3f> verts, List<int> tris, Vec3f[] vn, BracketParams p)
        {
            int W = 1600, H = 1400;
            Bitmap bmp = new Bitmap(W, H, PixelFormat.Format24bppRgb);
            float[] zbuf = new float[W * H];
            for (int i = 0; i < zbuf.Length; i++) zbuf[i] = float.MaxValue;

            using (Graphics g = Graphics.FromImage(bmp))
            {
                g.Clear(Color.FromArgb(236, 238, 242));
                using (Pen borderPen = new Pen(Color.FromArgb(203, 213, 225), 2))
                {
                    g.DrawRectangle(borderPen, 16, 16, 772, 672);
                    g.DrawRectangle(borderPen, 812, 16, 772, 672);
                    g.DrawRectangle(borderPen, 16, 712, 772, 672);
                    g.DrawRectangle(borderPen, 812, 712, 772, 672);
                }
            }

            Vec3f ctrMain = new Vec3f((float)(p.L * 0.48), (float)(p.H * 0.52), (float)(p.BFlange * 0.5));
            Vec3f ctrFront = new Vec3f((float)(p.L * 0.5), (float)(p.H * 0.5), (float)(p.BFlange * 0.5));
            Vec3f ctrDetail = new Vec3f((float)(p.L * 0.28), (float)(p.H * 0.58), (float)(p.BFlange * 0.5));

            DrawSingleView(bmp, zbuf, W, verts, tris, vn, p, 24, 48, 756, 632, 0f, 0f, true, ctrMain, 0.96f);
            DrawSingleView(bmp, zbuf, W, verts, tris, vn, p, 820, 48, 756, 632, -90f, 0f, true, ctrFront, 0.96f);
            DrawSingleView(bmp, zbuf, W, verts, tris, vn, p, 24, 744, 756, 632, -32f, -8f, false, ctrDetail, 1.85f);
            DrawSingleView(bmp, zbuf, W, verts, tris, vn, p, 820, 744, 756, 632, -34f, 14f, false, ctrMain, 1.04f);

            using (Graphics g = Graphics.FromImage(bmp))
            using (Font fnt = new Font("Segoe UI", 14f, FontStyle.Bold))
            using (Brush br = new SolidBrush(Color.FromArgb(30, 41, 59)))
            {
                g.DrawString("1. Ortho Seite (300 x 205 mm) - 3 Fenster", fnt, br, 28, 22);
                g.DrawString("2. Ortho Front (42 mm) - Offset-Steg & 3 Wandloecher", fnt, br, 824, 22);
                g.DrawString("3. Detail Schraege - Freier Schraubstreifen & Hohlkehlen", fnt, br, 28, 718);
                g.DrawString("4. Studio-Isometrie - 3+2 freie Senkbohrungen", fnt, br, 824, 718);
            }

            bmp.Save(pngPath, ImageFormat.Png);
            bmp.Dispose();
        }
    }
}
