// Reference-vector generator for CITY-PLANET-R015.6.
//
// Builds each encoded node tree with FastNoise2 1.1.1 on its scalar feature set and writes the
// uniform-grid output as a `.f32` vector file (see generate.sh for the exact command).
//
// Usage: generate <out-dir> <nx> <ny> <nz> <seed,seed,...> <graph.fn2>...
//
// Vector file layout, little endian: "FN2V", u32 nx, u32 ny, u32 nz, i32 seed, then nx*ny*nz f32
// values with x innermost. The grid origin is (-8, -8, -8) and the steps are (16/nx, 16/ny, 5)
// (a 64 x 64 x 4 grid steps 0.25 in x and y).
#include <FastNoise/FastNoise_C.h>

#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <fstream>
#include <iostream>
#include <sstream>
#include <string>
#include <vector>

// FastSIMD::FeatureSet::SCALAR is `Invalid | FeatureFlag::Scalar`; fnNewFromEncodedNodeTree takes the
// enum value, so the flag is read from the header the library ships.
#include <FastSIMD/Utility/FeatureEnums.h>

static std::string stem(const std::string& path) {
  auto slash = path.find_last_of('/');
  auto name = slash == std::string::npos ? path : path.substr(slash + 1);
  return name.substr(0, name.find_last_of('.'));
}

static void put32(std::ofstream& out, uint32_t v) {
  for (int i = 0; i < 4; i++) out.put(static_cast<char>((v >> (8 * i)) & 0xff));
}

int main(int argc, char** argv) {
  if (argc < 7) {
    std::cerr << "usage: generate <out-dir> <nx> <ny> <nz> <seeds> <graph.fn2>...\n";
    return 2;
  }
  const std::string outDir = argv[1];
  const int nx = std::atoi(argv[2]), ny = std::atoi(argv[3]), nz = std::atoi(argv[4]);
  std::vector<int> seeds;
  {
    std::stringstream list(argv[5]);
    std::string item;
    while (std::getline(list, item, ',')) seeds.push_back(std::atoi(item.c_str()));
  }
  const float xs = 16.0f / nx, ys = 16.0f / ny, zs = 5.0f;
  for (int a = 6; a < argc; a++) {
    std::ifstream in(argv[a]);
    std::string encoded;
    std::getline(in, encoded);
    void* node = fnNewFromEncodedNodeTree(encoded.c_str(), static_cast<unsigned>(FastSIMD::FeatureSet::SCALAR));
    if (!node) {
      std::cerr << "cannot decode " << argv[a] << "\n";
      return 1;
    }
    if (fnGetActiveFeatureSet(node) != static_cast<unsigned>(FastSIMD::FeatureSet::SCALAR)) {
      std::cerr << "scalar feature set unavailable for " << argv[a] << "\n";
      return 1;
    }
    std::vector<float> values(static_cast<size_t>(nx) * ny * nz);
    for (int seed : seeds) {
      fnGenUniformGrid3D(node, values.data(), -8.0f, -8.0f, -8.0f, nx, ny, nz, xs, ys, zs, seed, nullptr);
      std::ofstream out(outDir + "/" + stem(argv[a]) + ".seed" + std::to_string(seed) + ".f32", std::ios::binary);
      out.write("FN2V", 4);
      put32(out, nx);
      put32(out, ny);
      put32(out, nz);
      put32(out, static_cast<uint32_t>(seed));
      for (float v : values) {
        uint32_t bits;
        static_assert(sizeof(bits) == sizeof(v));
        __builtin_memcpy(&bits, &v, sizeof(bits));
        put32(out, bits);
      }
    }
    fnDeleteNodeRef(node);
  }
  return 0;
}
