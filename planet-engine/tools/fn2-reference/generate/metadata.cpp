// Prints the metadata table of FastNoise2 1.1.1: the index, name and members of every node.
// Run by generate.sh; the output is tools/fn2-reference/fixtures/metadata-1.1.1.txt.
#include <FastNoise/FastNoise_C.h>
#include <cstdio>
int main(){
  int n=fnGetMetadataCount();
  for(int id=0;id<n;id++){
    printf("%d %s\n",id,fnGetMetadataName(id));
    for(int v=0;v<fnGetMetadataVariableCount(id);v++){
      int t=fnGetMetadataVariableType(id,v);
      if(t==0) printf("  var %d %s float %.9g\n",v,fnGetMetadataVariableName(id,v),fnGetMetadataVariableDefaultFloat(id,v));
      else if(t==1) printf("  var %d %s int %d\n",v,fnGetMetadataVariableName(id,v),fnGetMetadataVariableDefaultIntEnum(id,v));
      else { printf("  var %d %s enum %d [",v,fnGetMetadataVariableName(id,v),fnGetMetadataVariableDefaultIntEnum(id,v));
        for(int e=0;e<fnGetMetadataEnumCount(id,v);e++) printf("%s%s",e?",":"",fnGetMetadataEnumName(id,v,e)); printf("]\n"); }
    }
    for(int v=0;v<fnGetMetadataNodeLookupCount(id);v++) printf("  src %d %s\n",v,fnGetMetadataNodeLookupName(id,v));
    for(int v=0;v<fnGetMetadataHybridCount(id);v++) printf("  hyb %d %s %.9g\n",v,fnGetMetadataHybridName(id,v),fnGetMetadataHybridDefault(id,v));
  }
}
