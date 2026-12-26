// WebGL2 presentation pass. The 2D surface remains usable on file URLs and devices without WebGL2.
function display(surface){
 if(location.protocol==='file:'||new URLSearchParams(location.search).has('canvas'))return
 const screen=document.createElement('canvas')
 screen.width=surface.width;screen.height=surface.height
 const gl=screen.getContext('webgl2',{alpha:false,antialias:false})
 if(!gl)return
 const prog=gl.createProgram()
 function shader(kind,source){
 const s=gl.createShader(kind);gl.shaderSource(s,source);gl.compileShader(s)
 if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
 gl.attachShader(prog,s)
 }
 shader(gl.VERTEX_SHADER,`#version 300 es
 out vec2 uv;
 void main(){
 vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 uv=vec2(p.x,1.-p.y);gl_Position=vec4(p*2.-1.,0.,1.);
 }`)
 shader(gl.FRAGMENT_SHADER,`#version 300 es
 precision highp float;
 uniform sampler2D frame;
 uniform float strength;
 in vec2 uv;
 out vec4 result;
 void main(){
 vec3 v=texture(frame,uv).rgb;
 vec2 q=uv-.5;
 vec3 hot=vec3(0.);
 for(int i=0;i<8;i++){
 float a=float(i)*.785398;
 vec2 d=vec2(cos(a),sin(a))/vec2(textureSize(frame,0));
 hot+=max(texture(frame,uv+3.*d).rgb-.74,vec3(0.));
 }
 result=vec4(v*(1.-strength*.32*dot(q,q))+strength*.066*hot,1.);
 }`)
 gl.linkProgram(prog)
 if(!gl.getProgramParameter(prog,gl.LINK_STATUS))return
 gl.useProgram(prog);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
 for(const v of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,v,gl.NEAREST)
 const power=gl.getUniformLocation(prog,'strength')
 screen.style='position:absolute;pointer-events:none'
 surface.after(screen)
 screen.onwebglcontextlost=()=>screen.remove()
 return strength=>{
 if(screen.width!==surface.width){
   screen.width=surface.width
   gl.viewport(0,0,screen.width,screen.height)
 }
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,surface)
 gl.uniform1f(power,strength);gl.drawArrays(gl.TRIANGLES,0,3)
 }
}
