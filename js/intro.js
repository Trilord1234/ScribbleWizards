(()=>{var kc=0,Al=1,Vc=2;var Cl=1,La=2,Pn=3,Hn=0,kt=1,Wt=2,Ln=0,Ci=1,bn=2,Rl=3,Il=4,Gc=5,ci=100,Hc=101,Wc=102,Xc=103,qc=104,Yc=200,$c=201,Zc=202,Jc=203,ra=204,aa=205,Kc=206,Qc=207,jc=208,eh=209,th=210,nh=211,ih=212,sh=213,rh=214,Da=0,Ua=1,Fa=2,Ri=3,Na=4,Oa=5,Ba=6,za=7,ka=0,ah=1,oh=2,$n=0,lh=1,ch=2,hh=3,Va=4,uh=5,dh=6,fh=7;var Pl=300,Ni=301,Oi=302,Ga=303,Ha=304,vr=306,fs=1e3,Cn=1001,oa=1002,Qt=1003,ph=1004;var yr=1005;var rn=1006,Wa=1007;var xi=1008;var Mn=1009,Ll=1010,Dl=1011,Ms=1012,Xa=1013,gi=1014,Sn=1015,Bi=1016,qa=1017,Ya=1018,Ss=1020,Ul=35902,Fl=35899,Nl=1021,Ol=1022,dn=1023,ps=1026,Ts=1027,$a=1028,Za=1029,Ja=1030,Ka=1031;var Qa=1033,br=33776,Mr=33777,Sr=33778,Tr=33779,ja=35840,eo=35841,to=35842,no=35843,io=36196,so=37492,ro=37496,ao=37808,oo=37809,lo=37810,co=37811,ho=37812,uo=37813,fo=37814,po=37815,mo=37816,xo=37817,go=37818,_o=37819,vo=37820,yo=37821,bo=36492,Mo=36494,So=36495,To=36283,Eo=36284,wo=36285,Ao=36286;var Ws=2300,la=2301,sa=2302,vl=2400,yl=2401,bl=2402;var mh=3200,xh=3201;var Co=0,gh=1,Zn="",$t="srgb",Ii="srgb-linear",Xs="linear",mt="srgb";var Ai=7680;var Ml=519,_h=512,vh=513,yh=514,Bl=515,bh=516,Mh=517,Sh=518,Th=519,ca=35044;var zl="300 es",vn=2e3,qs=2001;function kl(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function Ys(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Eh(){let i=Ys("canvas");return i.style.display="block",i}var pc={},ms=null;function $s(...i){let e="THREE."+i.shift();ms?ms("log",e,...i):console.log(e,...i)}function He(...i){let e="THREE."+i.shift();ms?ms("warn",e,...i):console.warn(e,...i)}function tt(...i){let e="THREE."+i.shift();ms?ms("error",e,...i):console.error(e,...i)}function xs(...i){let e=i.join(" ");e in pc||(pc[e]=!0,He(...i))}function wh(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}var Wn=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let s=n[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}},Gt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Wo=Math.PI/180,ha=180/Math.PI;function li(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Gt[i&255]+Gt[i>>8&255]+Gt[i>>16&255]+Gt[i>>24&255]+"-"+Gt[e&255]+Gt[e>>8&255]+"-"+Gt[e>>16&15|64]+Gt[e>>24&255]+"-"+Gt[t&63|128]+Gt[t>>8&255]+"-"+Gt[t>>16&255]+Gt[t>>24&255]+Gt[n&255]+Gt[n>>8&255]+Gt[n>>16&255]+Gt[n>>24&255]).toLowerCase()}function nt(i,e,t){return Math.max(e,Math.min(t,i))}function xu(i,e){return(i%e+e)%e}function Xo(i,e,t){return(1-t)*i+t*e}function An(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function gt(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var Fe=class i{constructor(e=0,t=0){i.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=nt(this.x,e.x,t.x),this.y=nt(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=nt(this.x,e,t),this.y=nt(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(nt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(nt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*n-a*s+e.x,this.y=r*s+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Xn=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,a,o){let c=n[s+0],l=n[s+1],h=n[s+2],u=n[s+3],d=r[a+0],f=r[a+1],m=r[a+2],g=r[a+3];if(o<=0){e[t+0]=c,e[t+1]=l,e[t+2]=h,e[t+3]=u;return}if(o>=1){e[t+0]=d,e[t+1]=f,e[t+2]=m,e[t+3]=g;return}if(u!==g||c!==d||l!==f||h!==m){let x=c*d+l*f+h*m+u*g;x<0&&(d=-d,f=-f,m=-m,g=-g,x=-x);let p=1-o;if(x<.9995){let y=Math.acos(x),S=Math.sin(y);p=Math.sin(p*y)/S,o=Math.sin(o*y)/S,c=c*p+d*o,l=l*p+f*o,h=h*p+m*o,u=u*p+g*o}else{c=c*p+d*o,l=l*p+f*o,h=h*p+m*o,u=u*p+g*o;let y=1/Math.sqrt(c*c+l*l+h*h+u*u);c*=y,l*=y,h*=y,u*=y}}e[t]=c,e[t+1]=l,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,s,r,a){let o=n[s],c=n[s+1],l=n[s+2],h=n[s+3],u=r[a],d=r[a+1],f=r[a+2],m=r[a+3];return e[t]=o*m+h*u+c*f-l*d,e[t+1]=c*m+h*d+l*u-o*f,e[t+2]=l*m+h*f+o*d-c*u,e[t+3]=h*m-o*u-c*d-l*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,c=Math.sin,l=o(n/2),h=o(s/2),u=o(r/2),d=c(n/2),f=c(s/2),m=c(r/2);switch(a){case"XYZ":this._x=d*h*u+l*f*m,this._y=l*f*u-d*h*m,this._z=l*h*m+d*f*u,this._w=l*h*u-d*f*m;break;case"YXZ":this._x=d*h*u+l*f*m,this._y=l*f*u-d*h*m,this._z=l*h*m-d*f*u,this._w=l*h*u+d*f*m;break;case"ZXY":this._x=d*h*u-l*f*m,this._y=l*f*u+d*h*m,this._z=l*h*m+d*f*u,this._w=l*h*u-d*f*m;break;case"ZYX":this._x=d*h*u-l*f*m,this._y=l*f*u+d*h*m,this._z=l*h*m-d*f*u,this._w=l*h*u+d*f*m;break;case"YZX":this._x=d*h*u+l*f*m,this._y=l*f*u+d*h*m,this._z=l*h*m-d*f*u,this._w=l*h*u-d*f*m;break;case"XZY":this._x=d*h*u-l*f*m,this._y=l*f*u-d*h*m,this._z=l*h*m+d*f*u,this._w=l*h*u+d*f*m;break;default:He("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],r=t[8],a=t[1],o=t[5],c=t[9],l=t[2],h=t[6],u=t[10],d=n+o+u;if(d>0){let f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-c)*f,this._y=(r-l)*f,this._z=(a-s)*f}else if(n>o&&n>u){let f=2*Math.sqrt(1+n-o-u);this._w=(h-c)/f,this._x=.25*f,this._y=(s+a)/f,this._z=(r+l)/f}else if(o>u){let f=2*Math.sqrt(1+o-n-u);this._w=(r-l)/f,this._x=(s+a)/f,this._y=.25*f,this._z=(c+h)/f}else{let f=2*Math.sqrt(1+u-n-o);this._w=(a-s)/f,this._x=(r+l)/f,this._y=(c+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(nt(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=t._x,c=t._y,l=t._z,h=t._w;return this._x=n*h+a*o+s*l-r*c,this._y=s*h+a*c+r*o-n*l,this._z=r*h+a*l+n*c-s*o,this._w=a*h-n*o-s*c-r*l,this._onChangeCallback(),this}slerp(e,t){if(t<=0)return this;if(t>=1)return this.copy(e);let n=e._x,s=e._y,r=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,s=-s,r=-r,a=-a,o=-o);let c=1-t;if(o<.9995){let l=Math.acos(o),h=Math.sin(l);c=Math.sin(c*l)/h,t=Math.sin(t*l)/h,this._x=this._x*c+n*t,this._y=this._y*c+s*t,this._z=this._z*c+r*t,this._w=this._w*c+a*t,this._onChangeCallback()}else this._x=this._x*c+n*t,this._y=this._y*c+s*t,this._z=this._z*c+r*t,this._w=this._w*c+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},L=class i{constructor(e=0,t=0,n=0){i.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(mc.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(mc.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,r=e.x,a=e.y,o=e.z,c=e.w,l=2*(a*s-o*n),h=2*(o*t-r*s),u=2*(r*n-a*t);return this.x=t+c*l+a*u-o*h,this.y=n+c*h+o*l-r*u,this.z=s+c*u+r*h-a*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=nt(this.x,e.x,t.x),this.y=nt(this.y,e.y,t.y),this.z=nt(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=nt(this.x,e,t),this.y=nt(this.y,e,t),this.z=nt(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(nt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,r=e.z,a=t.x,o=t.y,c=t.z;return this.x=s*c-r*o,this.y=r*a-n*c,this.z=n*o-s*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return qo.copy(this).projectOnVector(e),this.sub(qo)}reflect(e){return this.sub(qo.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(nt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},qo=new L,mc=new Xn,$e=class i{constructor(e,t,n,s,r,a,o,c,l){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,c,l)}set(e,t,n,s,r,a,o,c,l){let h=this.elements;return h[0]=e,h[1]=s,h[2]=o,h[3]=t,h[4]=r,h[5]=c,h[6]=n,h[7]=a,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[3],c=n[6],l=n[1],h=n[4],u=n[7],d=n[2],f=n[5],m=n[8],g=s[0],x=s[3],p=s[6],y=s[1],S=s[4],E=s[7],A=s[2],T=s[5],C=s[8];return r[0]=a*g+o*y+c*A,r[3]=a*x+o*S+c*T,r[6]=a*p+o*E+c*C,r[1]=l*g+h*y+u*A,r[4]=l*x+h*S+u*T,r[7]=l*p+h*E+u*C,r[2]=d*g+f*y+m*A,r[5]=d*x+f*S+m*T,r[8]=d*p+f*E+m*C,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],h=e[8];return t*a*h-t*o*l-n*r*h+n*o*c+s*r*l-s*a*c}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],h=e[8],u=h*a-o*l,d=o*c-h*r,f=l*r-a*c,m=t*u+n*d+s*f;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);let g=1/m;return e[0]=u*g,e[1]=(s*l-h*n)*g,e[2]=(o*n-s*a)*g,e[3]=d*g,e[4]=(h*t-s*c)*g,e[5]=(s*r-o*t)*g,e[6]=f*g,e[7]=(n*c-l*t)*g,e[8]=(a*t-n*r)*g,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,a,o){let c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*a+l*o)+a+e,-s*l,s*c,-s*(-l*a+c*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(Yo.makeScale(e,t)),this}rotate(e){return this.premultiply(Yo.makeRotation(-e)),this}translate(e,t){return this.premultiply(Yo.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Yo=new $e,xc=new $e().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),gc=new $e().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function gu(){let i={enabled:!0,workingColorSpace:Ii,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===mt&&(s.r=Gn(s.r),s.g=Gn(s.g),s.b=Gn(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===mt&&(s.r=ds(s.r),s.g=ds(s.g),s.b=ds(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Zn?Xs:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return xs("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),i.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return xs("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),i.colorSpaceToWorking(s,r)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Ii]:{primaries:e,whitePoint:n,transfer:Xs,toXYZ:xc,fromXYZ:gc,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:$t},outputColorSpaceConfig:{drawingBufferColorSpace:$t}},[$t]:{primaries:e,whitePoint:n,transfer:mt,toXYZ:xc,fromXYZ:gc,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:$t}}}),i}var ot=gu();function Gn(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function ds(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Zi,ua=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement=="undefined")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Zi===void 0&&(Zi=Ys("canvas")),Zi.width=e.width,Zi.height=e.height;let s=Zi.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=Zi}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement!="undefined"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement!="undefined"&&e instanceof HTMLCanvasElement||typeof ImageBitmap!="undefined"&&e instanceof ImageBitmap){let t=Ys("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=Gn(r[a]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Gn(t[n]/255)*255):t[n]=Gn(t[n]);return{data:t,width:e.width,height:e.height}}else return He("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},_u=0,gs=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:_u++}),this.uuid=li(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement!="undefined"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):t instanceof VideoFrame?e.set(t.displayHeight,t.displayWidth,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push($o(s[a].image)):r.push($o(s[a]))}else r=$o(s);n.url=r}return t||(e.images[this.uuid]=n),n}};function $o(i){return typeof HTMLImageElement!="undefined"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement!="undefined"&&i instanceof HTMLCanvasElement||typeof ImageBitmap!="undefined"&&i instanceof ImageBitmap?ua.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(He("Texture: Unable to serialize Texture."),{})}var vu=0,Zo=new L,Zt=class i extends Wn{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=Cn,s=Cn,r=rn,a=xi,o=dn,c=Mn,l=i.DEFAULT_ANISOTROPY,h=Zn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:vu++}),this.uuid=li(),this.name="",this.source=new gs(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=c,this.offset=new Fe(0,0),this.repeat=new Fe(1,1),this.center=new Fe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new $e,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(Zo).x}get height(){return this.source.getSize(Zo).y}get depth(){return this.source.getSize(Zo).z}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){He(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){He(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Pl)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case fs:e.x=e.x-Math.floor(e.x);break;case Cn:e.x=e.x<0?0:1;break;case oa:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case fs:e.y=e.y-Math.floor(e.y);break;case Cn:e.y=e.y<0?0:1;break;case oa:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Zt.DEFAULT_IMAGE=null;Zt.DEFAULT_MAPPING=Pl;Zt.DEFAULT_ANISOTROPY=1;var pt=class i{constructor(e=0,t=0,n=0,s=1){i.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*n+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r,c=e.elements,l=c[0],h=c[4],u=c[8],d=c[1],f=c[5],m=c[9],g=c[2],x=c[6],p=c[10];if(Math.abs(h-d)<.01&&Math.abs(u-g)<.01&&Math.abs(m-x)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+g)<.1&&Math.abs(m+x)<.1&&Math.abs(l+f+p-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let S=(l+1)/2,E=(f+1)/2,A=(p+1)/2,T=(h+d)/4,C=(u+g)/4,D=(m+x)/4;return S>E&&S>A?S<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(S),s=T/n,r=C/n):E>A?E<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(E),n=T/s,r=D/s):A<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(A),n=C/r,s=D/r),this.set(n,s,r,t),this}let y=Math.sqrt((x-m)*(x-m)+(u-g)*(u-g)+(d-h)*(d-h));return Math.abs(y)<.001&&(y=1),this.x=(x-m)/y,this.y=(u-g)/y,this.z=(d-h)/y,this.w=Math.acos((l+f+p-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=nt(this.x,e.x,t.x),this.y=nt(this.y,e.y,t.y),this.z=nt(this.z,e.z,t.z),this.w=nt(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=nt(this.x,e,t),this.y=nt(this.y,e,t),this.z=nt(this.z,e,t),this.w=nt(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(nt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},da=class extends Wn{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:rn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new pt(0,0,e,t),this.scissorTest=!1,this.viewport=new pt(0,0,e,t);let s={width:e,height:t,depth:n.depth},r=new Zt(s);this.textures=[];let a=n.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview}_setTextureOptions(e={}){let t={minFilter:rn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new gs(s)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},Rn=class extends da{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Zs=class extends Zt{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Qt,this.minFilter=Qt,this.wrapR=Cn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var fa=class extends Zt{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Qt,this.minFilter=Qt,this.wrapR=Cn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var In=class{constructor(e=new L(1/0,1/0,1/0),t=new L(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(xn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(xn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=xn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,xn):xn.fromBufferAttribute(r,a),xn.applyMatrix4(e.matrixWorld),this.expandByPoint(xn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Dr.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Dr.copy(n.boundingBox)),Dr.applyMatrix4(e.matrixWorld),this.union(Dr)}let s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,xn),xn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Us),Ur.subVectors(this.max,Us),Ji.subVectors(e.a,Us),Ki.subVectors(e.b,Us),Qi.subVectors(e.c,Us),ni.subVectors(Ki,Ji),ii.subVectors(Qi,Ki),Si.subVectors(Ji,Qi);let t=[0,-ni.z,ni.y,0,-ii.z,ii.y,0,-Si.z,Si.y,ni.z,0,-ni.x,ii.z,0,-ii.x,Si.z,0,-Si.x,-ni.y,ni.x,0,-ii.y,ii.x,0,-Si.y,Si.x,0];return!Jo(t,Ji,Ki,Qi,Ur)||(t=[1,0,0,0,1,0,0,0,1],!Jo(t,Ji,Ki,Qi,Ur))?!1:(Fr.crossVectors(ni,ii),t=[Fr.x,Fr.y,Fr.z],Jo(t,Ji,Ki,Qi,Ur))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,xn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(xn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Nn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Nn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Nn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Nn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Nn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Nn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Nn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Nn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Nn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},Nn=[new L,new L,new L,new L,new L,new L,new L,new L],xn=new L,Dr=new In,Ji=new L,Ki=new L,Qi=new L,ni=new L,ii=new L,Si=new L,Us=new L,Ur=new L,Fr=new L,Ti=new L;function Jo(i,e,t,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){Ti.fromArray(i,r);let o=s.x*Math.abs(Ti.x)+s.y*Math.abs(Ti.y)+s.z*Math.abs(Ti.z),c=e.dot(Ti),l=t.dot(Ti),h=n.dot(Ti);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>o)return!1}return!0}var yu=new In,Fs=new L,Ko=new L,qn=class{constructor(e=new L,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):yu.setFromPoints(e).getCenter(n);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Fs.subVectors(e,this.center);let t=Fs.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(Fs,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Ko.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Fs.copy(e.center).add(Ko)),this.expandByPoint(Fs.copy(e.center).sub(Ko))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},On=new L,Qo=new L,Nr=new L,si=new L,jo=new L,Or=new L,el=new L,Js=class{constructor(e=new L,t=new L(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,On)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=On.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(On.copy(this.origin).addScaledVector(this.direction,t),On.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){Qo.copy(e).add(t).multiplyScalar(.5),Nr.copy(t).sub(e).normalize(),si.copy(this.origin).sub(Qo);let r=e.distanceTo(t)*.5,a=-this.direction.dot(Nr),o=si.dot(this.direction),c=-si.dot(Nr),l=si.lengthSq(),h=Math.abs(1-a*a),u,d,f,m;if(h>0)if(u=a*c-o,d=a*o-c,m=r*h,u>=0)if(d>=-m)if(d<=m){let g=1/h;u*=g,d*=g,f=u*(u+a*d+2*o)+d*(a*u+d+2*c)+l}else d=r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*c)+l;else d=-r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*c)+l;else d<=-m?(u=Math.max(0,-(-a*r+o)),d=u>0?-r:Math.min(Math.max(-r,-c),r),f=-u*u+d*(d+2*c)+l):d<=m?(u=0,d=Math.min(Math.max(-r,-c),r),f=d*(d+2*c)+l):(u=Math.max(0,-(a*r+o)),d=u>0?r:Math.min(Math.max(-r,-c),r),f=-u*u+d*(d+2*c)+l);else d=a>0?-r:r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(Qo).addScaledVector(Nr,d),f}intersectSphere(e,t){On.subVectors(e.center,this.origin);let n=On.dot(this.direction),s=On.dot(On)-n*n,r=e.radius*e.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,c=n+a;return c<0?null:o<0?this.at(c,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,a,o,c,l=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return l>=0?(n=(e.min.x-d.x)*l,s=(e.max.x-d.x)*l):(n=(e.max.x-d.x)*l,s=(e.min.x-d.x)*l),h>=0?(r=(e.min.y-d.y)*h,a=(e.max.y-d.y)*h):(r=(e.max.y-d.y)*h,a=(e.min.y-d.y)*h),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),u>=0?(o=(e.min.z-d.z)*u,c=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,c=(e.min.z-d.z)*u),n>c||o>s)||((o>n||n!==n)&&(n=o),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,On)!==null}intersectTriangle(e,t,n,s,r){jo.subVectors(t,e),Or.subVectors(n,e),el.crossVectors(jo,Or);let a=this.direction.dot(el),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;si.subVectors(this.origin,e);let c=o*this.direction.dot(Or.crossVectors(si,Or));if(c<0)return null;let l=o*this.direction.dot(jo.cross(si));if(l<0||c+l>a)return null;let h=-o*si.dot(el);return h<0?null:this.at(h/a,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},_t=class i{constructor(e,t,n,s,r,a,o,c,l,h,u,d,f,m,g,x){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,c,l,h,u,d,f,m,g,x)}set(e,t,n,s,r,a,o,c,l,h,u,d,f,m,g,x){let p=this.elements;return p[0]=e,p[4]=t,p[8]=n,p[12]=s,p[1]=r,p[5]=a,p[9]=o,p[13]=c,p[2]=l,p[6]=h,p[10]=u,p[14]=d,p[3]=f,p[7]=m,p[11]=g,p[15]=x,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,n=e.elements,s=1/ji.setFromMatrixColumn(e,0).length(),r=1/ji.setFromMatrixColumn(e,1).length(),a=1/ji.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,r=e.z,a=Math.cos(n),o=Math.sin(n),c=Math.cos(s),l=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(e.order==="XYZ"){let d=a*h,f=a*u,m=o*h,g=o*u;t[0]=c*h,t[4]=-c*u,t[8]=l,t[1]=f+m*l,t[5]=d-g*l,t[9]=-o*c,t[2]=g-d*l,t[6]=m+f*l,t[10]=a*c}else if(e.order==="YXZ"){let d=c*h,f=c*u,m=l*h,g=l*u;t[0]=d+g*o,t[4]=m*o-f,t[8]=a*l,t[1]=a*u,t[5]=a*h,t[9]=-o,t[2]=f*o-m,t[6]=g+d*o,t[10]=a*c}else if(e.order==="ZXY"){let d=c*h,f=c*u,m=l*h,g=l*u;t[0]=d-g*o,t[4]=-a*u,t[8]=m+f*o,t[1]=f+m*o,t[5]=a*h,t[9]=g-d*o,t[2]=-a*l,t[6]=o,t[10]=a*c}else if(e.order==="ZYX"){let d=a*h,f=a*u,m=o*h,g=o*u;t[0]=c*h,t[4]=m*l-f,t[8]=d*l+g,t[1]=c*u,t[5]=g*l+d,t[9]=f*l-m,t[2]=-l,t[6]=o*c,t[10]=a*c}else if(e.order==="YZX"){let d=a*c,f=a*l,m=o*c,g=o*l;t[0]=c*h,t[4]=g-d*u,t[8]=m*u+f,t[1]=u,t[5]=a*h,t[9]=-o*h,t[2]=-l*h,t[6]=f*u+m,t[10]=d-g*u}else if(e.order==="XZY"){let d=a*c,f=a*l,m=o*c,g=o*l;t[0]=c*h,t[4]=-u,t[8]=l*h,t[1]=d*u+g,t[5]=a*h,t[9]=f*u-m,t[2]=m*u-f,t[6]=o*h,t[10]=g*u+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(bu,e,Mu)}lookAt(e,t,n){let s=this.elements;return nn.subVectors(e,t),nn.lengthSq()===0&&(nn.z=1),nn.normalize(),ri.crossVectors(n,nn),ri.lengthSq()===0&&(Math.abs(n.z)===1?nn.x+=1e-4:nn.z+=1e-4,nn.normalize(),ri.crossVectors(n,nn)),ri.normalize(),Br.crossVectors(nn,ri),s[0]=ri.x,s[4]=Br.x,s[8]=nn.x,s[1]=ri.y,s[5]=Br.y,s[9]=nn.y,s[2]=ri.z,s[6]=Br.z,s[10]=nn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[4],c=n[8],l=n[12],h=n[1],u=n[5],d=n[9],f=n[13],m=n[2],g=n[6],x=n[10],p=n[14],y=n[3],S=n[7],E=n[11],A=n[15],T=s[0],C=s[4],D=s[8],b=s[12],_=s[1],R=s[5],F=s[9],z=s[13],G=s[2],$=s[6],X=s[10],re=s[14],H=s[3],ae=s[7],oe=s[11],Oe=s[15];return r[0]=a*T+o*_+c*G+l*H,r[4]=a*C+o*R+c*$+l*ae,r[8]=a*D+o*F+c*X+l*oe,r[12]=a*b+o*z+c*re+l*Oe,r[1]=h*T+u*_+d*G+f*H,r[5]=h*C+u*R+d*$+f*ae,r[9]=h*D+u*F+d*X+f*oe,r[13]=h*b+u*z+d*re+f*Oe,r[2]=m*T+g*_+x*G+p*H,r[6]=m*C+g*R+x*$+p*ae,r[10]=m*D+g*F+x*X+p*oe,r[14]=m*b+g*z+x*re+p*Oe,r[3]=y*T+S*_+E*G+A*H,r[7]=y*C+S*R+E*$+A*ae,r[11]=y*D+S*F+E*X+A*oe,r[15]=y*b+S*z+E*re+A*Oe,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],a=e[1],o=e[5],c=e[9],l=e[13],h=e[2],u=e[6],d=e[10],f=e[14],m=e[3],g=e[7],x=e[11],p=e[15];return m*(+r*c*u-s*l*u-r*o*d+n*l*d+s*o*f-n*c*f)+g*(+t*c*f-t*l*d+r*a*d-s*a*f+s*l*h-r*c*h)+x*(+t*l*u-t*o*f-r*a*u+n*a*f+r*o*h-n*l*h)+p*(-s*o*h-t*c*u+t*o*d+s*a*u-n*a*d+n*c*h)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],h=e[8],u=e[9],d=e[10],f=e[11],m=e[12],g=e[13],x=e[14],p=e[15],y=u*x*l-g*d*l+g*c*f-o*x*f-u*c*p+o*d*p,S=m*d*l-h*x*l-m*c*f+a*x*f+h*c*p-a*d*p,E=h*g*l-m*u*l+m*o*f-a*g*f-h*o*p+a*u*p,A=m*u*c-h*g*c-m*o*d+a*g*d+h*o*x-a*u*x,T=t*y+n*S+s*E+r*A;if(T===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let C=1/T;return e[0]=y*C,e[1]=(g*d*r-u*x*r-g*s*f+n*x*f+u*s*p-n*d*p)*C,e[2]=(o*x*r-g*c*r+g*s*l-n*x*l-o*s*p+n*c*p)*C,e[3]=(u*c*r-o*d*r-u*s*l+n*d*l+o*s*f-n*c*f)*C,e[4]=S*C,e[5]=(h*x*r-m*d*r+m*s*f-t*x*f-h*s*p+t*d*p)*C,e[6]=(m*c*r-a*x*r-m*s*l+t*x*l+a*s*p-t*c*p)*C,e[7]=(a*d*r-h*c*r+h*s*l-t*d*l-a*s*f+t*c*f)*C,e[8]=E*C,e[9]=(m*u*r-h*g*r-m*n*f+t*g*f+h*n*p-t*u*p)*C,e[10]=(a*g*r-m*o*r+m*n*l-t*g*l-a*n*p+t*o*p)*C,e[11]=(h*o*r-a*u*r-h*n*l+t*u*l+a*n*f-t*o*f)*C,e[12]=A*C,e[13]=(h*g*s-m*u*s+m*n*d-t*g*d-h*n*x+t*u*x)*C,e[14]=(m*o*s-a*g*s-m*n*c+t*g*c+a*n*x-t*o*x)*C,e[15]=(a*u*s-h*o*s+h*n*c-t*u*c-a*n*d+t*o*d)*C,this}scale(e){let t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),r=1-n,a=e.x,o=e.y,c=e.z,l=r*a,h=r*o;return this.set(l*a+n,l*o-s*c,l*c+s*o,0,l*o+s*c,h*o+n,h*c-s*a,0,l*c-s*o,h*c+s*a,r*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,a){return this.set(1,n,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,r=t._x,a=t._y,o=t._z,c=t._w,l=r+r,h=a+a,u=o+o,d=r*l,f=r*h,m=r*u,g=a*h,x=a*u,p=o*u,y=c*l,S=c*h,E=c*u,A=n.x,T=n.y,C=n.z;return s[0]=(1-(g+p))*A,s[1]=(f+E)*A,s[2]=(m-S)*A,s[3]=0,s[4]=(f-E)*T,s[5]=(1-(d+p))*T,s[6]=(x+y)*T,s[7]=0,s[8]=(m+S)*C,s[9]=(x-y)*C,s[10]=(1-(d+g))*C,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements,r=ji.set(s[0],s[1],s[2]).length(),a=ji.set(s[4],s[5],s[6]).length(),o=ji.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),e.x=s[12],e.y=s[13],e.z=s[14],gn.copy(this);let l=1/r,h=1/a,u=1/o;return gn.elements[0]*=l,gn.elements[1]*=l,gn.elements[2]*=l,gn.elements[4]*=h,gn.elements[5]*=h,gn.elements[6]*=h,gn.elements[8]*=u,gn.elements[9]*=u,gn.elements[10]*=u,t.setFromRotationMatrix(gn),n.x=r,n.y=a,n.z=o,this}makePerspective(e,t,n,s,r,a,o=vn,c=!1){let l=this.elements,h=2*r/(t-e),u=2*r/(n-s),d=(t+e)/(t-e),f=(n+s)/(n-s),m,g;if(c)m=r/(a-r),g=a*r/(a-r);else if(o===vn)m=-(a+r)/(a-r),g=-2*a*r/(a-r);else if(o===qs)m=-a/(a-r),g=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=h,l[4]=0,l[8]=d,l[12]=0,l[1]=0,l[5]=u,l[9]=f,l[13]=0,l[2]=0,l[6]=0,l[10]=m,l[14]=g,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,s,r,a,o=vn,c=!1){let l=this.elements,h=2/(t-e),u=2/(n-s),d=-(t+e)/(t-e),f=-(n+s)/(n-s),m,g;if(c)m=1/(a-r),g=a/(a-r);else if(o===vn)m=-2/(a-r),g=-(a+r)/(a-r);else if(o===qs)m=-1/(a-r),g=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=h,l[4]=0,l[8]=0,l[12]=d,l[1]=0,l[5]=u,l[9]=0,l[13]=f,l[2]=0,l[6]=0,l[10]=m,l[14]=g,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},ji=new L,gn=new _t,bu=new L(0,0,0),Mu=new L(1,1,1),ri=new L,Br=new L,nn=new L,_c=new _t,vc=new Xn,un=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,r=s[0],a=s[4],o=s[8],c=s[1],l=s[5],h=s[9],u=s[2],d=s[6],f=s[10];switch(t){case"XYZ":this._y=Math.asin(nt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,l),this._z=0);break;case"YXZ":this._x=Math.asin(-nt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(nt(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-nt(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-a,l));break;case"YZX":this._z=Math.asin(nt(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-nt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,l),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:He("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return _c.makeRotationFromQuaternion(e),this.setFromRotationMatrix(_c,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return vc.setFromEuler(this),this.setFromQuaternion(vc,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};un.DEFAULT_ORDER="XYZ";var Ks=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},Su=0,yc=new L,es=new Xn,Bn=new _t,zr=new L,Ns=new L,Tu=new L,Eu=new Xn,bc=new L(1,0,0),Mc=new L(0,1,0),Sc=new L(0,0,1),Tc={type:"added"},wu={type:"removed"},ts={type:"childadded",child:null},tl={type:"childremoved",child:null},It=class i extends Wn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Su++}),this.uuid=li(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new L,t=new un,n=new Xn,s=new L(1,1,1);function r(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new _t},normalMatrix:{value:new $e}}),this.matrix=new _t,this.matrixWorld=new _t,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Ks,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return es.setFromAxisAngle(e,t),this.quaternion.multiply(es),this}rotateOnWorldAxis(e,t){return es.setFromAxisAngle(e,t),this.quaternion.premultiply(es),this}rotateX(e){return this.rotateOnAxis(bc,e)}rotateY(e){return this.rotateOnAxis(Mc,e)}rotateZ(e){return this.rotateOnAxis(Sc,e)}translateOnAxis(e,t){return yc.copy(e).applyQuaternion(this.quaternion),this.position.add(yc.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(bc,e)}translateY(e){return this.translateOnAxis(Mc,e)}translateZ(e){return this.translateOnAxis(Sc,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Bn.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?zr.copy(e):zr.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),Ns.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Bn.lookAt(Ns,zr,this.up):Bn.lookAt(zr,Ns,this.up),this.quaternion.setFromRotationMatrix(Bn),s&&(Bn.extractRotation(s.matrixWorld),es.setFromRotationMatrix(Bn),this.quaternion.premultiply(es.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(tt("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Tc),ts.child=e,this.dispatchEvent(ts),ts.child=null):tt("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(wu),tl.child=e,this.dispatchEvent(tl),tl.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Bn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Bn.multiply(e.parent.matrixWorld)),e.applyMatrix4(Bn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Tc),ts.child=e,this.dispatchEvent(ts),ts.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ns,e,Tu),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ns,Eu,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let c=o.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){let u=c[l];r(e.shapes,u)}else r(e.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let c=0,l=this.material.length;c<l;c++)o.push(r(e.materials,this.material[c]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let c=this.animations[o];s.animations.push(r(e.animations,c))}}if(t){let o=a(e.geometries),c=a(e.materials),l=a(e.textures),h=a(e.images),u=a(e.shapes),d=a(e.skeletons),f=a(e.animations),m=a(e.nodes);o.length>0&&(n.geometries=o),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),m.length>0&&(n.nodes=m)}return n.object=s,n;function a(o){let c=[];for(let l in o){let h=o[l];delete h.metadata,c.push(h)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}};It.DEFAULT_UP=new L(0,1,0);It.DEFAULT_MATRIX_AUTO_UPDATE=!0;It.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var _n=new L,zn=new L,nl=new L,kn=new L,ns=new L,is=new L,Ec=new L,il=new L,sl=new L,rl=new L,al=new pt,ol=new pt,ll=new pt,Vn=class i{constructor(e=new L,t=new L,n=new L){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),_n.subVectors(e,t),s.cross(_n);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){_n.subVectors(s,t),zn.subVectors(n,t),nl.subVectors(e,t);let a=_n.dot(_n),o=_n.dot(zn),c=_n.dot(nl),l=zn.dot(zn),h=zn.dot(nl),u=a*l-o*o;if(u===0)return r.set(0,0,0),null;let d=1/u,f=(l*c-o*h)*d,m=(a*h-o*c)*d;return r.set(1-f-m,m,f)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,kn)===null?!1:kn.x>=0&&kn.y>=0&&kn.x+kn.y<=1}static getInterpolation(e,t,n,s,r,a,o,c){return this.getBarycoord(e,t,n,s,kn)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,kn.x),c.addScaledVector(a,kn.y),c.addScaledVector(o,kn.z),c)}static getInterpolatedAttribute(e,t,n,s,r,a){return al.setScalar(0),ol.setScalar(0),ll.setScalar(0),al.fromBufferAttribute(e,t),ol.fromBufferAttribute(e,n),ll.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(al,r.x),a.addScaledVector(ol,r.y),a.addScaledVector(ll,r.z),a}static isFrontFacing(e,t,n,s){return _n.subVectors(n,t),zn.subVectors(e,t),_n.cross(zn).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return _n.subVectors(this.c,this.b),zn.subVectors(this.a,this.b),_n.cross(zn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,r=this.c,a,o;ns.subVectors(s,n),is.subVectors(r,n),il.subVectors(e,n);let c=ns.dot(il),l=is.dot(il);if(c<=0&&l<=0)return t.copy(n);sl.subVectors(e,s);let h=ns.dot(sl),u=is.dot(sl);if(h>=0&&u<=h)return t.copy(s);let d=c*u-h*l;if(d<=0&&c>=0&&h<=0)return a=c/(c-h),t.copy(n).addScaledVector(ns,a);rl.subVectors(e,r);let f=ns.dot(rl),m=is.dot(rl);if(m>=0&&f<=m)return t.copy(r);let g=f*l-c*m;if(g<=0&&l>=0&&m<=0)return o=l/(l-m),t.copy(n).addScaledVector(is,o);let x=h*m-f*u;if(x<=0&&u-h>=0&&f-m>=0)return Ec.subVectors(r,s),o=(u-h)/(u-h+(f-m)),t.copy(s).addScaledVector(Ec,o);let p=1/(x+g+d);return a=g*p,o=d*p,t.copy(n).addScaledVector(ns,a).addScaledVector(is,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Ah={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ai={h:0,s:0,l:0},kr={h:0,s:0,l:0};function cl(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var Ze=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=$t){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,ot.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=ot.workingColorSpace){return this.r=e,this.g=t,this.b=n,ot.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=ot.workingColorSpace){if(e=xu(e,1),t=nt(t,0,1),n=nt(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,a=2*n-r;this.r=cl(a,r,e+1/3),this.g=cl(a,r,e),this.b=cl(a,r,e-1/3)}return ot.colorSpaceToWorking(this,s),this}setStyle(e,t=$t){function n(r){r!==void 0&&parseFloat(r)<1&&He("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:He("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);He("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=$t){let n=Ah[e.toLowerCase()];return n!==void 0?this.setHex(n,t):He("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Gn(e.r),this.g=Gn(e.g),this.b=Gn(e.b),this}copyLinearToSRGB(e){return this.r=ds(e.r),this.g=ds(e.g),this.b=ds(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=$t){return ot.workingToColorSpace(Ht.copy(this),e),Math.round(nt(Ht.r*255,0,255))*65536+Math.round(nt(Ht.g*255,0,255))*256+Math.round(nt(Ht.b*255,0,255))}getHexString(e=$t){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=ot.workingColorSpace){ot.workingToColorSpace(Ht.copy(this),t);let n=Ht.r,s=Ht.g,r=Ht.b,a=Math.max(n,s,r),o=Math.min(n,s,r),c,l,h=(o+a)/2;if(o===a)c=0,l=0;else{let u=a-o;switch(l=h<=.5?u/(a+o):u/(2-a-o),a){case n:c=(s-r)/u+(s<r?6:0);break;case s:c=(r-n)/u+2;break;case r:c=(n-s)/u+4;break}c/=6}return e.h=c,e.s=l,e.l=h,e}getRGB(e,t=ot.workingColorSpace){return ot.workingToColorSpace(Ht.copy(this),t),e.r=Ht.r,e.g=Ht.g,e.b=Ht.b,e}getStyle(e=$t){ot.workingToColorSpace(Ht.copy(this),e);let t=Ht.r,n=Ht.g,s=Ht.b;return e!==$t?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(ai),this.setHSL(ai.h+e,ai.s+t,ai.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(ai),e.getHSL(kr);let n=Xo(ai.h,kr.h,t),s=Xo(ai.s,kr.s,t),r=Xo(ai.l,kr.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Ht=new Ze;Ze.NAMES=Ah;var Au=0,yn=class extends Wn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Au++}),this.uuid=li(),this.name="",this.type="Material",this.blending=Ci,this.side=Hn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=ra,this.blendDst=aa,this.blendEquation=ci,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ze(0,0,0),this.blendAlpha=0,this.depthFunc=Ri,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Ml,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ai,this.stencilZFail=Ai,this.stencilZPass=Ai,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){He(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){He(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Ci&&(n.blending=this.blending),this.side!==Hn&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==ra&&(n.blendSrc=this.blendSrc),this.blendDst!==aa&&(n.blendDst=this.blendDst),this.blendEquation!==ci&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Ri&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Ml&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Ai&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Ai&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Ai&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let c=r[o];delete c.metadata,a.push(c)}return a}if(t){let r=s(e.textures),a=s(e.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},Yn=class extends yn{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ze(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new un,this.combine=ka,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var Rt=new L,Vr=new Fe,Cu=0,Lt=class{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Cu++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=ca,this.updateRanges=[],this.gpuType=Sn,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Vr.fromBufferAttribute(this,t),Vr.applyMatrix3(e),this.setXY(t,Vr.x,Vr.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Rt.fromBufferAttribute(this,t),Rt.applyMatrix3(e),this.setXYZ(t,Rt.x,Rt.y,Rt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Rt.fromBufferAttribute(this,t),Rt.applyMatrix4(e),this.setXYZ(t,Rt.x,Rt.y,Rt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Rt.fromBufferAttribute(this,t),Rt.applyNormalMatrix(e),this.setXYZ(t,Rt.x,Rt.y,Rt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Rt.fromBufferAttribute(this,t),Rt.transformDirection(e),this.setXYZ(t,Rt.x,Rt.y,Rt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=An(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=gt(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=An(t,this.array)),t}setX(e,t){return this.normalized&&(t=gt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=An(t,this.array)),t}setY(e,t){return this.normalized&&(t=gt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=An(t,this.array)),t}setZ(e,t){return this.normalized&&(t=gt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=An(t,this.array)),t}setW(e,t){return this.normalized&&(t=gt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=gt(t,this.array),n=gt(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=gt(t,this.array),n=gt(n,this.array),s=gt(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=gt(t,this.array),n=gt(n,this.array),s=gt(s,this.array),r=gt(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==ca&&(e.usage=this.usage),e}};var Qs=class extends Lt{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var js=class extends Lt{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var lt=class extends Lt{constructor(e,t,n){super(new Float32Array(e),t,n)}},Ru=0,hn=new _t,hl=new It,ss=new L,sn=new In,Os=new In,Nt=new L,wt=class i extends Wn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Ru++}),this.uuid=li(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(kl(e)?js:Qs)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new $e().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return hn.makeRotationFromQuaternion(e),this.applyMatrix4(hn),this}rotateX(e){return hn.makeRotationX(e),this.applyMatrix4(hn),this}rotateY(e){return hn.makeRotationY(e),this.applyMatrix4(hn),this}rotateZ(e){return hn.makeRotationZ(e),this.applyMatrix4(hn),this}translate(e,t,n){return hn.makeTranslation(e,t,n),this.applyMatrix4(hn),this}scale(e,t,n){return hn.makeScale(e,t,n),this.applyMatrix4(hn),this}lookAt(e){return hl.lookAt(e),hl.updateMatrix(),this.applyMatrix4(hl.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ss).negate(),this.translate(ss.x,ss.y,ss.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let s=0,r=e.length;s<r;s++){let a=e[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new lt(n,3))}else{let n=Math.min(e.length,t.count);for(let s=0;s<n;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&He("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new In);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){tt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new L(-1/0,-1/0,-1/0),new L(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let r=t[n];sn.setFromBufferAttribute(r),this.morphTargetsRelative?(Nt.addVectors(this.boundingBox.min,sn.min),this.boundingBox.expandByPoint(Nt),Nt.addVectors(this.boundingBox.max,sn.max),this.boundingBox.expandByPoint(Nt)):(this.boundingBox.expandByPoint(sn.min),this.boundingBox.expandByPoint(sn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&tt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new qn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){tt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new L,1/0);return}if(e){let n=this.boundingSphere.center;if(sn.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let o=t[r];Os.setFromBufferAttribute(o),this.morphTargetsRelative?(Nt.addVectors(sn.min,Os.min),sn.expandByPoint(Nt),Nt.addVectors(sn.max,Os.max),sn.expandByPoint(Nt)):(sn.expandByPoint(Os.min),sn.expandByPoint(Os.max))}sn.getCenter(n);let s=0;for(let r=0,a=e.count;r<a;r++)Nt.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(Nt));if(t)for(let r=0,a=t.length;r<a;r++){let o=t[r],c=this.morphTargetsRelative;for(let l=0,h=o.count;l<h;l++)Nt.fromBufferAttribute(o,l),c&&(ss.fromBufferAttribute(e,l),Nt.add(ss)),s=Math.max(s,n.distanceToSquared(Nt))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&tt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){tt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,s=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Lt(new Float32Array(4*n.count),4));let a=this.getAttribute("tangent"),o=[],c=[];for(let D=0;D<n.count;D++)o[D]=new L,c[D]=new L;let l=new L,h=new L,u=new L,d=new Fe,f=new Fe,m=new Fe,g=new L,x=new L;function p(D,b,_){l.fromBufferAttribute(n,D),h.fromBufferAttribute(n,b),u.fromBufferAttribute(n,_),d.fromBufferAttribute(r,D),f.fromBufferAttribute(r,b),m.fromBufferAttribute(r,_),h.sub(l),u.sub(l),f.sub(d),m.sub(d);let R=1/(f.x*m.y-m.x*f.y);isFinite(R)&&(g.copy(h).multiplyScalar(m.y).addScaledVector(u,-f.y).multiplyScalar(R),x.copy(u).multiplyScalar(f.x).addScaledVector(h,-m.x).multiplyScalar(R),o[D].add(g),o[b].add(g),o[_].add(g),c[D].add(x),c[b].add(x),c[_].add(x))}let y=this.groups;y.length===0&&(y=[{start:0,count:e.count}]);for(let D=0,b=y.length;D<b;++D){let _=y[D],R=_.start,F=_.count;for(let z=R,G=R+F;z<G;z+=3)p(e.getX(z+0),e.getX(z+1),e.getX(z+2))}let S=new L,E=new L,A=new L,T=new L;function C(D){A.fromBufferAttribute(s,D),T.copy(A);let b=o[D];S.copy(b),S.sub(A.multiplyScalar(A.dot(b))).normalize(),E.crossVectors(T,b);let R=E.dot(c[D])<0?-1:1;a.setXYZW(D,S.x,S.y,S.z,R)}for(let D=0,b=y.length;D<b;++D){let _=y[D],R=_.start,F=_.count;for(let z=R,G=R+F;z<G;z+=3)C(e.getX(z+0)),C(e.getX(z+1)),C(e.getX(z+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Lt(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);let s=new L,r=new L,a=new L,o=new L,c=new L,l=new L,h=new L,u=new L;if(e)for(let d=0,f=e.count;d<f;d+=3){let m=e.getX(d+0),g=e.getX(d+1),x=e.getX(d+2);s.fromBufferAttribute(t,m),r.fromBufferAttribute(t,g),a.fromBufferAttribute(t,x),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),o.fromBufferAttribute(n,m),c.fromBufferAttribute(n,g),l.fromBufferAttribute(n,x),o.add(h),c.add(h),l.add(h),n.setXYZ(m,o.x,o.y,o.z),n.setXYZ(g,c.x,c.y,c.z),n.setXYZ(x,l.x,l.y,l.z)}else for(let d=0,f=t.count;d<f;d+=3)s.fromBufferAttribute(t,d+0),r.fromBufferAttribute(t,d+1),a.fromBufferAttribute(t,d+2),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Nt.fromBufferAttribute(e,t),Nt.normalize(),e.setXYZ(t,Nt.x,Nt.y,Nt.z)}toNonIndexed(){function e(o,c){let l=o.array,h=o.itemSize,u=o.normalized,d=new l.constructor(c.length*h),f=0,m=0;for(let g=0,x=c.length;g<x;g++){o.isInterleavedBufferAttribute?f=c[g]*o.data.stride+o.offset:f=c[g]*h;for(let p=0;p<h;p++)d[m++]=l[f++]}return new Lt(d,h,u)}if(this.index===null)return He("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let o in s){let c=s[o],l=e(c,n);t.setAttribute(o,l)}let r=this.morphAttributes;for(let o in r){let c=[],l=r[o];for(let h=0,u=l.length;h<u;h++){let d=l[h],f=e(d,n);c.push(f)}t.morphAttributes[o]=c}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,c=a.length;o<c;o++){let l=a[o];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let c in n){let l=n[c];e.data.attributes[c]=l.toJSON(e.data)}let s={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],h=[];for(let u=0,d=l.length;u<d;u++){let f=l[u];h.push(f.toJSON(e.data))}h.length>0&&(s[c]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let s=e.attributes;for(let l in s){let h=s[l];this.setAttribute(l,h.clone(t))}let r=e.morphAttributes;for(let l in r){let h=[],u=r[l];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(t));this.morphAttributes[l]=h}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let l=0,h=a.length;l<h;l++){let u=a[l];this.addGroup(u.start,u.count,u.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},wc=new _t,Ei=new Js,Gr=new qn,Ac=new L,Hr=new L,Wr=new L,Xr=new L,ul=new L,qr=new L,Cc=new L,Yr=new L,Ne=class extends It{constructor(e=new wt,t=new Yn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(s,e);let o=this.morphTargetInfluences;if(r&&o){qr.set(0,0,0);for(let c=0,l=r.length;c<l;c++){let h=o[c],u=r[c];h!==0&&(ul.fromBufferAttribute(u,e),a?qr.addScaledVector(ul,h):qr.addScaledVector(ul.sub(t),h))}t.add(qr)}return t}raycast(e,t){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Gr.copy(n.boundingSphere),Gr.applyMatrix4(r),Ei.copy(e.ray).recast(e.near),!(Gr.containsPoint(Ei.origin)===!1&&(Ei.intersectSphere(Gr,Ac)===null||Ei.origin.distanceToSquared(Ac)>(e.far-e.near)**2))&&(wc.copy(r).invert(),Ei.copy(e.ray).applyMatrix4(wc),!(n.boundingBox!==null&&Ei.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,Ei)))}_computeIntersections(e,t,n){let s,r=this.geometry,a=this.material,o=r.index,c=r.attributes.position,l=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,f=r.drawRange;if(o!==null)if(Array.isArray(a))for(let m=0,g=d.length;m<g;m++){let x=d[m],p=a[x.materialIndex],y=Math.max(x.start,f.start),S=Math.min(o.count,Math.min(x.start+x.count,f.start+f.count));for(let E=y,A=S;E<A;E+=3){let T=o.getX(E),C=o.getX(E+1),D=o.getX(E+2);s=$r(this,p,e,n,l,h,u,T,C,D),s&&(s.faceIndex=Math.floor(E/3),s.face.materialIndex=x.materialIndex,t.push(s))}}else{let m=Math.max(0,f.start),g=Math.min(o.count,f.start+f.count);for(let x=m,p=g;x<p;x+=3){let y=o.getX(x),S=o.getX(x+1),E=o.getX(x+2);s=$r(this,a,e,n,l,h,u,y,S,E),s&&(s.faceIndex=Math.floor(x/3),t.push(s))}}else if(c!==void 0)if(Array.isArray(a))for(let m=0,g=d.length;m<g;m++){let x=d[m],p=a[x.materialIndex],y=Math.max(x.start,f.start),S=Math.min(c.count,Math.min(x.start+x.count,f.start+f.count));for(let E=y,A=S;E<A;E+=3){let T=E,C=E+1,D=E+2;s=$r(this,p,e,n,l,h,u,T,C,D),s&&(s.faceIndex=Math.floor(E/3),s.face.materialIndex=x.materialIndex,t.push(s))}}else{let m=Math.max(0,f.start),g=Math.min(c.count,f.start+f.count);for(let x=m,p=g;x<p;x+=3){let y=x,S=x+1,E=x+2;s=$r(this,a,e,n,l,h,u,y,S,E),s&&(s.faceIndex=Math.floor(x/3),t.push(s))}}}};function Iu(i,e,t,n,s,r,a,o){let c;if(e.side===kt?c=n.intersectTriangle(a,r,s,!0,o):c=n.intersectTriangle(s,r,a,e.side===Hn,o),c===null)return null;Yr.copy(o),Yr.applyMatrix4(i.matrixWorld);let l=t.ray.origin.distanceTo(Yr);return l<t.near||l>t.far?null:{distance:l,point:Yr.clone(),object:i}}function $r(i,e,t,n,s,r,a,o,c,l){i.getVertexPosition(o,Hr),i.getVertexPosition(c,Wr),i.getVertexPosition(l,Xr);let h=Iu(i,e,t,n,Hr,Wr,Xr,Cc);if(h){let u=new L;Vn.getBarycoord(Cc,Hr,Wr,Xr,u),s&&(h.uv=Vn.getInterpolatedAttribute(s,o,c,l,u,new Fe)),r&&(h.uv1=Vn.getInterpolatedAttribute(r,o,c,l,u,new Fe)),a&&(h.normal=Vn.getInterpolatedAttribute(a,o,c,l,u,new L),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let d={a:o,b:c,c:l,normal:new L,materialIndex:0};Vn.getNormal(Hr,Wr,Xr,d.normal),h.face=d,h.barycoord=u}return h}var Jt=class i extends wt{constructor(e=1,t=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let c=[],l=[],h=[],u=[],d=0,f=0;m("z","y","x",-1,-1,n,t,e,a,r,0),m("z","y","x",1,-1,n,t,-e,a,r,1),m("x","z","y",1,1,e,n,t,s,a,2),m("x","z","y",1,-1,e,n,-t,s,a,3),m("x","y","z",1,-1,e,t,n,s,r,4),m("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new lt(l,3)),this.setAttribute("normal",new lt(h,3)),this.setAttribute("uv",new lt(u,2));function m(g,x,p,y,S,E,A,T,C,D,b){let _=E/C,R=A/D,F=E/2,z=A/2,G=T/2,$=C+1,X=D+1,re=0,H=0,ae=new L;for(let oe=0;oe<X;oe++){let Oe=oe*R-z;for(let qe=0;qe<$;qe++){let st=qe*_-F;ae[g]=st*y,ae[x]=Oe*S,ae[p]=G,l.push(ae.x,ae.y,ae.z),ae[g]=0,ae[x]=0,ae[p]=T>0?1:-1,h.push(ae.x,ae.y,ae.z),u.push(qe/C),u.push(1-oe/D),re+=1}}for(let oe=0;oe<D;oe++)for(let Oe=0;Oe<C;Oe++){let qe=d+Oe+$*oe,st=d+Oe+$*(oe+1),ut=d+(Oe+1)+$*(oe+1),dt=d+(Oe+1)+$*oe;c.push(qe,st,dt),c.push(st,ut,dt),H+=6}o.addGroup(f,H,b),f+=H,d+=re}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function zi(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(He("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone():Array.isArray(s)?e[t][n]=s.slice():e[t][n]=s}}return e}function Xt(i){let e={};for(let t=0;t<i.length;t++){let n=zi(i[t]);for(let s in n)e[s]=n[s]}return e}function Pu(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function Vl(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:ot.workingColorSpace}var Ch={clone:zi,merge:Xt},Lu=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Du=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,jt=class extends yn{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Lu,this.fragmentShader=Du,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=zi(e.uniforms),this.uniformsGroups=Pu(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}},er=class extends It{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new _t,this.projectionMatrix=new _t,this.projectionMatrixInverse=new _t,this.coordinateSystem=vn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},oi=new L,Rc=new Fe,Ic=new Fe,zt=class extends er{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=ha*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Wo*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return ha*2*Math.atan(Math.tan(Wo*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){oi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(oi.x,oi.y).multiplyScalar(-e/oi.z),oi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(oi.x,oi.y).multiplyScalar(-e/oi.z)}getViewSize(e,t){return this.getViewBounds(e,Rc,Ic),t.subVectors(Ic,Rc)}setViewOffset(e,t,n,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Wo*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let c=a.fullWidth,l=a.fullHeight;r+=a.offsetX*s/c,t-=a.offsetY*n/l,s*=a.width/c,n*=a.height/l}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},rs=-90,as=1,pa=class extends It{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new zt(rs,as,e,t);s.layers=this.layers,this.add(s);let r=new zt(rs,as,e,t);r.layers=this.layers,this.add(r);let a=new zt(rs,as,e,t);a.layers=this.layers,this.add(a);let o=new zt(rs,as,e,t);o.layers=this.layers,this.add(o);let c=new zt(rs,as,e,t);c.layers=this.layers,this.add(c);let l=new zt(rs,as,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,r,a,o,c]=t;for(let l of t)this.remove(l);if(e===vn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===qs)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,c,l,h]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),m=e.xr.enabled;e.xr.enabled=!1;let g=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,s),e.render(t,r),e.setRenderTarget(n,1,s),e.render(t,a),e.setRenderTarget(n,2,s),e.render(t,o),e.setRenderTarget(n,3,s),e.render(t,c),e.setRenderTarget(n,4,s),e.render(t,l),n.texture.generateMipmaps=g,e.setRenderTarget(n,5,s),e.render(t,h),e.setRenderTarget(u,d,f),e.xr.enabled=m,n.texture.needsPMREMUpdate=!0}},tr=class extends Zt{constructor(e=[],t=Ni,n,s,r,a,o,c,l,h){super(e,t,n,s,r,a,o,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},ma=class extends Rn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new tr(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new Jt(5,5,5),r=new jt({name:"CubemapFromEquirect",uniforms:zi(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:kt,blending:Ln});r.uniforms.tEquirect.value=t;let a=new Ne(s,r),o=t.minFilter;return t.minFilter===xi&&(t.minFilter=rn),new pa(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,s);e.setRenderTarget(r)}},Pt=class extends It{constructor(){super(),this.isGroup=!0,this.type="Group"}},Uu={type:"move"},_s=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Pt,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Pt,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new L,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new L),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Pt,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new L,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new L),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,a=null,o=this._targetRay,c=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){a=!0;for(let g of e.hand.values()){let x=t.getJointPose(g,n),p=this._getHandJoint(l,g);x!==null&&(p.matrix.fromArray(x.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=x.radius),p.visible=x!==null}let h=l.joints["index-finger-tip"],u=l.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,m=.005;l.inputState.pinching&&d>f+m?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&d<=f-m&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1));o!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Uu)))}return o!==null&&(o.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new Pt;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}};var Pi=class extends It{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new un,this.environmentIntensity=1,this.environmentRotation=new un,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__!="undefined"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}},xa=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=ca,this.updateRanges=[],this.version=0,this.uuid=li()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[n+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=li()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(t,this.stride);return n.setUsage(this.usage),n}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=li()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},Yt=new L,nr=class i{constructor(e,t,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)Yt.fromBufferAttribute(this,t),Yt.applyMatrix4(e),this.setXYZ(t,Yt.x,Yt.y,Yt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Yt.fromBufferAttribute(this,t),Yt.applyNormalMatrix(e),this.setXYZ(t,Yt.x,Yt.y,Yt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Yt.fromBufferAttribute(this,t),Yt.transformDirection(e),this.setXYZ(t,Yt.x,Yt.y,Yt.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=An(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=gt(n,this.array)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=gt(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=gt(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=gt(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=gt(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=An(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=An(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=An(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=An(t,this.array)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=gt(t,this.array),n=gt(n,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=gt(t,this.array),n=gt(n,this.array),s=gt(s,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=gt(t,this.array),n=gt(n,this.array),s=gt(s,this.array),r=gt(r,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){$s("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new Lt(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new i(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){$s("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}},hi=class extends yn{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Ze(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},os,Bs=new L,ls=new L,cs=new L,hs=new Fe,zs=new Fe,Rh=new _t,Zr=new L,ks=new L,Jr=new L,Pc=new Fe,dl=new Fe,Lc=new Fe,Li=class extends It{constructor(e=new hi){if(super(),this.isSprite=!0,this.type="Sprite",os===void 0){os=new wt;let t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new xa(t,5);os.setIndex([0,1,2,0,2,3]),os.setAttribute("position",new nr(n,3,0,!1)),os.setAttribute("uv",new nr(n,2,3,!1))}this.geometry=os,this.material=e,this.center=new Fe(.5,.5),this.count=1}raycast(e,t){e.camera===null&&tt('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),ls.setFromMatrixScale(this.matrixWorld),Rh.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),cs.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&ls.multiplyScalar(-cs.z);let n=this.material.rotation,s,r;n!==0&&(r=Math.cos(n),s=Math.sin(n));let a=this.center;Kr(Zr.set(-.5,-.5,0),cs,a,ls,s,r),Kr(ks.set(.5,-.5,0),cs,a,ls,s,r),Kr(Jr.set(.5,.5,0),cs,a,ls,s,r),Pc.set(0,0),dl.set(1,0),Lc.set(1,1);let o=e.ray.intersectTriangle(Zr,ks,Jr,!1,Bs);if(o===null&&(Kr(ks.set(-.5,.5,0),cs,a,ls,s,r),dl.set(0,1),o=e.ray.intersectTriangle(Zr,Jr,ks,!1,Bs),o===null))return;let c=e.ray.origin.distanceTo(Bs);c<e.near||c>e.far||t.push({distance:c,point:Bs.clone(),uv:Vn.getInterpolation(Bs,Zr,ks,Jr,Pc,dl,Lc,new Fe),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}};function Kr(i,e,t,n,s,r){hs.subVectors(i,t).addScalar(.5).multiply(n),s!==void 0?(zs.x=r*hs.x-s*hs.y,zs.y=s*hs.x+r*hs.y):zs.copy(hs),i.copy(e),i.x+=zs.x,i.y+=zs.y,i.applyMatrix4(Rh)}var ir=class extends Zt{constructor(e=null,t=1,n=1,s,r,a,o,c,l=Qt,h=Qt,u,d){super(null,a,o,c,l,h,s,r,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var sr=class extends Lt{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},us=new _t,Dc=new _t,Qr=[],Uc=new In,Fu=new _t,Vs=new Ne,Gs=new qn,rr=class extends Ne{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new sr(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,Fu)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new In),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,us),Uc.copy(e.boundingBox).applyMatrix4(us),this.boundingBox.union(Uc)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new qn),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,us),Gs.copy(e.boundingSphere).applyMatrix4(us),this.boundingSphere.union(Gs)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,a=e*r+1;for(let o=0;o<n.length;o++)n[o]=s[a+o]}raycast(e,t){let n=this.matrixWorld,s=this.count;if(Vs.geometry=this.geometry,Vs.material=this.material,Vs.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Gs.copy(this.boundingSphere),Gs.applyMatrix4(n),e.ray.intersectsSphere(Gs)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,us),Dc.multiplyMatrices(n,us),Vs.matrixWorld=Dc,Vs.raycast(e,Qr);for(let a=0,o=Qr.length;a<o;a++){let c=Qr[a];c.instanceId=r,c.object=this,t.push(c)}Qr.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new sr(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){let n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new ir(new Float32Array(s*this.count),s,this.count,$a,Sn));let r=this.morphTexture.source.data.data,a=0;for(let l=0;l<n.length;l++)a+=n[l];let o=this.geometry.morphTargetsRelative?1:1-a,c=s*e;r[c]=o,r.set(n,c+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},fl=new L,Nu=new L,Ou=new $e,wn=class{constructor(e=new L(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=fl.subVectors(n,t).cross(Nu.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let n=e.delta(fl),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let r=-(e.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:t.copy(e.start).addScaledVector(n,r)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||Ou.getNormalMatrix(e),s=this.coplanarPoint(fl).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},wi=new qn,Bu=new Fe(.5,.5),jr=new L,vs=class{constructor(e=new wn,t=new wn,n=new wn,s=new wn,r=new wn,a=new wn){this.planes=[e,t,n,s,r,a]}set(e,t,n,s,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=vn,n=!1){let s=this.planes,r=e.elements,a=r[0],o=r[1],c=r[2],l=r[3],h=r[4],u=r[5],d=r[6],f=r[7],m=r[8],g=r[9],x=r[10],p=r[11],y=r[12],S=r[13],E=r[14],A=r[15];if(s[0].setComponents(l-a,f-h,p-m,A-y).normalize(),s[1].setComponents(l+a,f+h,p+m,A+y).normalize(),s[2].setComponents(l+o,f+u,p+g,A+S).normalize(),s[3].setComponents(l-o,f-u,p-g,A-S).normalize(),n)s[4].setComponents(c,d,x,E).normalize(),s[5].setComponents(l-c,f-d,p-x,A-E).normalize();else if(s[4].setComponents(l-c,f-d,p-x,A-E).normalize(),t===vn)s[5].setComponents(l+c,f+d,p+x,A+E).normalize();else if(t===qs)s[5].setComponents(c,d,x,E).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),wi.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),wi.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(wi)}intersectsSprite(e){wi.center.set(0,0,0);let t=Bu.distanceTo(e.center);return wi.radius=.7071067811865476+t,wi.applyMatrix4(e.matrixWorld),this.intersectsSphere(wi)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if(jr.x=s.normal.x>0?e.max.x:e.min.x,jr.y=s.normal.y>0?e.max.y:e.min.y,jr.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(jr)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var ui=class extends yn{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Ze(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Fc=new _t,Sl=new Js,ea=new qn,ta=new L,Di=class extends It{constructor(e=new wt,t=new ui){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),ea.copy(n.boundingSphere),ea.applyMatrix4(s),ea.radius+=r,e.ray.intersectsSphere(ea)===!1)return;Fc.copy(s).invert(),Sl.copy(e.ray).applyMatrix4(Fc);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,l=n.index,u=n.attributes.position;if(l!==null){let d=Math.max(0,a.start),f=Math.min(l.count,a.start+a.count);for(let m=d,g=f;m<g;m++){let x=l.getX(m);ta.fromBufferAttribute(u,x),Nc(ta,x,c,s,e,t,this)}}else{let d=Math.max(0,a.start),f=Math.min(u.count,a.start+a.count);for(let m=d,g=f;m<g;m++)ta.fromBufferAttribute(u,m),Nc(ta,m,c,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Nc(i,e,t,n,s,r,a){let o=Sl.distanceSqToPoint(i);if(o<t){let c=new L;Sl.closestPointToPoint(i,c),c.applyMatrix4(n);let l=s.ray.origin.distanceTo(c);if(l<s.near||l>s.far)return;r.push({distance:l,distanceToRay:Math.sqrt(o),point:c,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}var ar=class extends Zt{constructor(e,t,n,s,r,a,o,c,l){super(e,t,n,s,r,a,o,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}},or=class extends Zt{constructor(e,t,n=gi,s,r,a,o=Qt,c=Qt,l,h=ps,u=1){if(h!==ps&&h!==Ts)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:e,height:t,depth:u};super(d,s,r,a,o,c,h,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new gs(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},lr=class extends Zt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},ys=class i extends wt{constructor(e=1,t=1,n=4,s=8,r=1){super(),this.type="CapsuleGeometry",this.parameters={radius:e,height:t,capSegments:n,radialSegments:s,heightSegments:r},t=Math.max(0,t),n=Math.max(1,Math.floor(n)),s=Math.max(3,Math.floor(s)),r=Math.max(1,Math.floor(r));let a=[],o=[],c=[],l=[],h=t/2,u=Math.PI/2*e,d=t,f=2*u+d,m=n*2+r,g=s+1,x=new L,p=new L;for(let y=0;y<=m;y++){let S=0,E=0,A=0,T=0;if(y<=n){let b=y/n,_=b*Math.PI/2;E=-h-e*Math.cos(_),A=e*Math.sin(_),T=-e*Math.cos(_),S=b*u}else if(y<=n+r){let b=(y-n)/r;E=-h+b*t,A=e,T=0,S=u+b*d}else{let b=(y-n-r)/n,_=b*Math.PI/2;E=h+e*Math.sin(_),A=e*Math.cos(_),T=e*Math.sin(_),S=u+d+b*u}let C=Math.max(0,Math.min(1,S/f)),D=0;y===0?D=.5/s:y===m&&(D=-.5/s);for(let b=0;b<=s;b++){let _=b/s,R=_*Math.PI*2,F=Math.sin(R),z=Math.cos(R);p.x=-A*z,p.y=E,p.z=A*F,o.push(p.x,p.y,p.z),x.set(-A*z,T,A*F),x.normalize(),c.push(x.x,x.y,x.z),l.push(_+D,C)}if(y>0){let b=(y-1)*g;for(let _=0;_<s;_++){let R=b+_,F=b+_+1,z=y*g+_,G=y*g+_+1;a.push(R,F,z),a.push(F,G,z)}}}this.setIndex(a),this.setAttribute("position",new lt(o,3)),this.setAttribute("normal",new lt(c,3)),this.setAttribute("uv",new lt(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.height,e.capSegments,e.radialSegments,e.heightSegments)}},cr=class i extends wt{constructor(e=1,t=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:s},t=Math.max(3,t);let r=[],a=[],o=[],c=[],l=new L,h=new Fe;a.push(0,0,0),o.push(0,0,1),c.push(.5,.5);for(let u=0,d=3;u<=t;u++,d+=3){let f=n+u/t*s;l.x=e*Math.cos(f),l.y=e*Math.sin(f),a.push(l.x,l.y,l.z),o.push(0,0,1),h.x=(a[d]/e+1)/2,h.y=(a[d+1]/e+1)/2,c.push(h.x,h.y)}for(let u=1;u<=t;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new lt(a,3)),this.setAttribute("normal",new lt(o,3)),this.setAttribute("uv",new lt(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.segments,e.thetaStart,e.thetaLength)}},Ui=class i extends wt{constructor(e=1,t=1,n=1,s=32,r=1,a=!1,o=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:c};let l=this;s=Math.floor(s),r=Math.floor(r);let h=[],u=[],d=[],f=[],m=0,g=[],x=n/2,p=0;y(),a===!1&&(e>0&&S(!0),t>0&&S(!1)),this.setIndex(h),this.setAttribute("position",new lt(u,3)),this.setAttribute("normal",new lt(d,3)),this.setAttribute("uv",new lt(f,2));function y(){let E=new L,A=new L,T=0,C=(t-e)/n;for(let D=0;D<=r;D++){let b=[],_=D/r,R=_*(t-e)+e;for(let F=0;F<=s;F++){let z=F/s,G=z*c+o,$=Math.sin(G),X=Math.cos(G);A.x=R*$,A.y=-_*n+x,A.z=R*X,u.push(A.x,A.y,A.z),E.set($,C,X).normalize(),d.push(E.x,E.y,E.z),f.push(z,1-_),b.push(m++)}g.push(b)}for(let D=0;D<s;D++)for(let b=0;b<r;b++){let _=g[b][D],R=g[b+1][D],F=g[b+1][D+1],z=g[b][D+1];(e>0||b!==0)&&(h.push(_,R,z),T+=3),(t>0||b!==r-1)&&(h.push(R,F,z),T+=3)}l.addGroup(p,T,0),p+=T}function S(E){let A=m,T=new Fe,C=new L,D=0,b=E===!0?e:t,_=E===!0?1:-1;for(let F=1;F<=s;F++)u.push(0,x*_,0),d.push(0,_,0),f.push(.5,.5),m++;let R=m;for(let F=0;F<=s;F++){let G=F/s*c+o,$=Math.cos(G),X=Math.sin(G);C.x=b*X,C.y=x*_,C.z=b*$,u.push(C.x,C.y,C.z),d.push(0,_,0),T.x=$*.5+.5,T.y=X*.5*_+.5,f.push(T.x,T.y),m++}for(let F=0;F<s;F++){let z=A+F,G=R+F;E===!0?h.push(G,G+1,z):h.push(G+1,G,z),D+=3}l.addGroup(p,D,E===!0?1:2),p+=D}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var ga=class i extends wt{constructor(e=[],t=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:s};let r=[],a=[];o(s),l(n),h(),this.setAttribute("position",new lt(r,3)),this.setAttribute("normal",new lt(r.slice(),3)),this.setAttribute("uv",new lt(a,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function o(y){let S=new L,E=new L,A=new L;for(let T=0;T<t.length;T+=3)f(t[T+0],S),f(t[T+1],E),f(t[T+2],A),c(S,E,A,y)}function c(y,S,E,A){let T=A+1,C=[];for(let D=0;D<=T;D++){C[D]=[];let b=y.clone().lerp(E,D/T),_=S.clone().lerp(E,D/T),R=T-D;for(let F=0;F<=R;F++)F===0&&D===T?C[D][F]=b:C[D][F]=b.clone().lerp(_,F/R)}for(let D=0;D<T;D++)for(let b=0;b<2*(T-D)-1;b++){let _=Math.floor(b/2);b%2===0?(d(C[D][_+1]),d(C[D+1][_]),d(C[D][_])):(d(C[D][_+1]),d(C[D+1][_+1]),d(C[D+1][_]))}}function l(y){let S=new L;for(let E=0;E<r.length;E+=3)S.x=r[E+0],S.y=r[E+1],S.z=r[E+2],S.normalize().multiplyScalar(y),r[E+0]=S.x,r[E+1]=S.y,r[E+2]=S.z}function h(){let y=new L;for(let S=0;S<r.length;S+=3){y.x=r[S+0],y.y=r[S+1],y.z=r[S+2];let E=x(y)/2/Math.PI+.5,A=p(y)/Math.PI+.5;a.push(E,1-A)}m(),u()}function u(){for(let y=0;y<a.length;y+=6){let S=a[y+0],E=a[y+2],A=a[y+4],T=Math.max(S,E,A),C=Math.min(S,E,A);T>.9&&C<.1&&(S<.2&&(a[y+0]+=1),E<.2&&(a[y+2]+=1),A<.2&&(a[y+4]+=1))}}function d(y){r.push(y.x,y.y,y.z)}function f(y,S){let E=y*3;S.x=e[E+0],S.y=e[E+1],S.z=e[E+2]}function m(){let y=new L,S=new L,E=new L,A=new L,T=new Fe,C=new Fe,D=new Fe;for(let b=0,_=0;b<r.length;b+=9,_+=6){y.set(r[b+0],r[b+1],r[b+2]),S.set(r[b+3],r[b+4],r[b+5]),E.set(r[b+6],r[b+7],r[b+8]),T.set(a[_+0],a[_+1]),C.set(a[_+2],a[_+3]),D.set(a[_+4],a[_+5]),A.copy(y).add(S).add(E).divideScalar(3);let R=x(A);g(T,_+0,y,R),g(C,_+2,S,R),g(D,_+4,E,R)}}function g(y,S,E,A){A<0&&y.x===1&&(a[S]=y.x-1),E.x===0&&E.z===0&&(a[S]=A/2/Math.PI+.5)}function x(y){return Math.atan2(y.z,-y.x)}function p(y){return Math.atan2(-y.y,Math.sqrt(y.x*y.x+y.z*y.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.vertices,e.indices,e.radius,e.details)}};var _a=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){He("Curve: .getPoint() not implemented.")}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,s=this.getPoint(0),r=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),r+=n.distanceTo(s),t.push(r),s=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),s=0,r=n.length,a;t?a=t:a=e*n[r-1];let o=0,c=r-1,l;for(;o<=c;)if(s=Math.floor(o+(c-o)/2),l=n[s]-a,l<0)o=s+1;else if(l>0)c=s-1;else{c=s;break}if(s=c,n[s]===a)return s/(r-1);let h=n[s],d=n[s+1]-h,f=(a-h)/d;return(s+f)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);let a=this.getPoint(s),o=this.getPoint(r),c=t||(a.isVector2?new Fe:new L);return c.copy(o).sub(a).normalize(),c}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new L,s=[],r=[],a=[],o=new L,c=new _t;for(let f=0;f<=e;f++){let m=f/e;s[f]=this.getTangentAt(m,new L)}r[0]=new L,a[0]=new L;let l=Number.MAX_VALUE,h=Math.abs(s[0].x),u=Math.abs(s[0].y),d=Math.abs(s[0].z);h<=l&&(l=h,n.set(1,0,0)),u<=l&&(l=u,n.set(0,1,0)),d<=l&&n.set(0,0,1),o.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let f=1;f<=e;f++){if(r[f]=r[f-1].clone(),a[f]=a[f-1].clone(),o.crossVectors(s[f-1],s[f]),o.length()>Number.EPSILON){o.normalize();let m=Math.acos(nt(s[f-1].dot(s[f]),-1,1));r[f].applyMatrix4(c.makeRotationAxis(o,m))}a[f].crossVectors(s[f],r[f])}if(t===!0){let f=Math.acos(nt(r[0].dot(r[e]),-1,1));f/=e,s[0].dot(o.crossVectors(r[0],r[e]))>0&&(f=-f);for(let m=1;m<=e;m++)r[m].applyMatrix4(c.makeRotationAxis(s[m],f*m)),a[m].crossVectors(s[m],r[m])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}};function Gl(){let i=0,e=0,t=0,n=0;function s(r,a,o,c){i=r,e=o,t=-3*r+3*a-2*o-c,n=2*r-2*a+o+c}return{initCatmullRom:function(r,a,o,c,l){s(a,o,l*(o-r),l*(c-a))},initNonuniformCatmullRom:function(r,a,o,c,l,h,u){let d=(a-r)/l-(o-r)/(l+h)+(o-a)/h,f=(o-a)/h-(c-a)/(h+u)+(c-o)/u;d*=h,f*=h,s(a,o,d,f)},calc:function(r){let a=r*r,o=a*r;return i+e*r+t*a+n*o}}}var na=new L,pl=new Gl,ml=new Gl,xl=new Gl,hr=class extends _a{constructor(e=[],t=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=s}getPoint(e,t=new L){let n=t,s=this.points,r=s.length,a=(r-(this.closed?0:1))*e,o=Math.floor(a),c=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:c===0&&o===r-1&&(o=r-2,c=1);let l,h;this.closed||o>0?l=s[(o-1)%r]:(na.subVectors(s[0],s[1]).add(s[0]),l=na);let u=s[o%r],d=s[(o+1)%r];if(this.closed||o+2<r?h=s[(o+2)%r]:(na.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=na),this.curveType==="centripetal"||this.curveType==="chordal"){let f=this.curveType==="chordal"?.5:.25,m=Math.pow(l.distanceToSquared(u),f),g=Math.pow(u.distanceToSquared(d),f),x=Math.pow(d.distanceToSquared(h),f);g<1e-4&&(g=1),m<1e-4&&(m=g),x<1e-4&&(x=g),pl.initNonuniformCatmullRom(l.x,u.x,d.x,h.x,m,g,x),ml.initNonuniformCatmullRom(l.y,u.y,d.y,h.y,m,g,x),xl.initNonuniformCatmullRom(l.z,u.z,d.z,h.z,m,g,x)}else this.curveType==="catmullrom"&&(pl.initCatmullRom(l.x,u.x,d.x,h.x,this.tension),ml.initCatmullRom(l.y,u.y,d.y,h.y,this.tension),xl.initCatmullRom(l.z,u.z,d.z,h.z,this.tension));return n.set(pl.calc(c),ml.calc(c),xl.calc(c)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new L().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};var ur=class i extends wt{constructor(e=[new Fe(0,-.5),new Fe(.5,0),new Fe(0,.5)],t=12,n=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:e,segments:t,phiStart:n,phiLength:s},t=Math.floor(t),s=nt(s,0,Math.PI*2);let r=[],a=[],o=[],c=[],l=[],h=1/t,u=new L,d=new Fe,f=new L,m=new L,g=new L,x=0,p=0;for(let y=0;y<=e.length-1;y++)switch(y){case 0:x=e[y+1].x-e[y].x,p=e[y+1].y-e[y].y,f.x=p*1,f.y=-x,f.z=p*0,g.copy(f),f.normalize(),c.push(f.x,f.y,f.z);break;case e.length-1:c.push(g.x,g.y,g.z);break;default:x=e[y+1].x-e[y].x,p=e[y+1].y-e[y].y,f.x=p*1,f.y=-x,f.z=p*0,m.copy(f),f.x+=g.x,f.y+=g.y,f.z+=g.z,f.normalize(),c.push(f.x,f.y,f.z),g.copy(m)}for(let y=0;y<=t;y++){let S=n+y*h*s,E=Math.sin(S),A=Math.cos(S);for(let T=0;T<=e.length-1;T++){u.x=e[T].x*E,u.y=e[T].y,u.z=e[T].x*A,a.push(u.x,u.y,u.z),d.x=y/t,d.y=T/(e.length-1),o.push(d.x,d.y);let C=c[3*T+0]*E,D=c[3*T+1],b=c[3*T+0]*A;l.push(C,D,b)}}for(let y=0;y<t;y++)for(let S=0;S<e.length-1;S++){let E=S+y*e.length,A=E,T=E+e.length,C=E+e.length+1,D=E+1;r.push(A,T,D),r.push(C,D,T)}this.setIndex(r),this.setAttribute("position",new lt(a,3)),this.setAttribute("uv",new lt(o,2)),this.setAttribute("normal",new lt(l,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.points,e.segments,e.phiStart,e.phiLength)}},dr=class i extends ga{constructor(e=1,t=0){let n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],s=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,s,e,t),this.type="OctahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}},an=class i extends wt{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let r=e/2,a=t/2,o=Math.floor(n),c=Math.floor(s),l=o+1,h=c+1,u=e/o,d=t/c,f=[],m=[],g=[],x=[];for(let p=0;p<h;p++){let y=p*d-a;for(let S=0;S<l;S++){let E=S*u-r;m.push(E,-y,0),g.push(0,0,1),x.push(S/o),x.push(1-p/c)}}for(let p=0;p<c;p++)for(let y=0;y<o;y++){let S=y+l*p,E=y+l*(p+1),A=y+1+l*(p+1),T=y+1+l*p;f.push(S,E,T),f.push(E,A,T)}this.setIndex(f),this.setAttribute("position",new lt(m,3)),this.setAttribute("normal",new lt(g,3)),this.setAttribute("uv",new lt(x,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}};var fr=class i extends wt{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let c=Math.min(a+o,Math.PI),l=0,h=[],u=new L,d=new L,f=[],m=[],g=[],x=[];for(let p=0;p<=n;p++){let y=[],S=p/n,E=0;p===0&&a===0?E=.5/t:p===n&&c===Math.PI&&(E=-.5/t);for(let A=0;A<=t;A++){let T=A/t;u.x=-e*Math.cos(s+T*r)*Math.sin(a+S*o),u.y=e*Math.cos(a+S*o),u.z=e*Math.sin(s+T*r)*Math.sin(a+S*o),m.push(u.x,u.y,u.z),d.copy(u).normalize(),g.push(d.x,d.y,d.z),x.push(T+E,1-S),y.push(l++)}h.push(y)}for(let p=0;p<n;p++)for(let y=0;y<t;y++){let S=h[p][y+1],E=h[p][y],A=h[p+1][y],T=h[p+1][y+1];(p!==0||a>0)&&f.push(S,E,T),(p!==n-1||c<Math.PI)&&f.push(E,A,T)}this.setIndex(f),this.setAttribute("position",new lt(m,3)),this.setAttribute("normal",new lt(g,3)),this.setAttribute("uv",new lt(x,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var pr=class i extends wt{constructor(e=1,t=.4,n=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:s,arc:r},n=Math.floor(n),s=Math.floor(s);let a=[],o=[],c=[],l=[],h=new L,u=new L,d=new L;for(let f=0;f<=n;f++)for(let m=0;m<=s;m++){let g=m/s*r,x=f/n*Math.PI*2;u.x=(e+t*Math.cos(x))*Math.cos(g),u.y=(e+t*Math.cos(x))*Math.sin(g),u.z=t*Math.sin(x),o.push(u.x,u.y,u.z),h.x=e*Math.cos(g),h.y=e*Math.sin(g),d.subVectors(u,h).normalize(),c.push(d.x,d.y,d.z),l.push(m/s),l.push(f/n)}for(let f=1;f<=n;f++)for(let m=1;m<=s;m++){let g=(s+1)*f+m-1,x=(s+1)*(f-1)+m-1,p=(s+1)*(f-1)+m,y=(s+1)*f+m;a.push(g,x,y),a.push(x,p,y)}this.setIndex(a),this.setAttribute("position",new lt(o,3)),this.setAttribute("normal",new lt(c,3)),this.setAttribute("uv",new lt(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc)}};var bt=class extends yn{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Ze(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ze(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Co,this.normalScale=new Fe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new un,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}};var di=class extends yn{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Ze(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ze(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Co,this.normalScale=new Fe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new un,this.combine=ka,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},va=class extends yn{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=mh,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},ya=class extends yn{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function ia(i,e){return!i||i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function zu(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}var Fi=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],r=t[n-1];n:{e:{let a;t:{i:if(!(e<s)){for(let o=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=t[++n],e<s)break e}a=t.length;break t}if(!(e>=r)){let o=t[1];e<o&&(n=2,r=o);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(s=r,r=t[--n-1],e>=r)break e}a=n,n=0;break t}break n}for(;n<a;){let o=n+a>>>1;e<t[o]?a=o:n=o+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)t[a]=n[r+a];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},ba=class extends Fi{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:vl,endingEnd:vl}}intervalChanged_(e,t,n){let s=this.parameterPositions,r=e-2,a=e+1,o=s[r],c=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case yl:r=e,o=2*t-n;break;case bl:r=s.length-2,o=t+s[r]-s[r+1];break;default:r=e,o=n}if(c===void 0)switch(this.getSettings_().endingEnd){case yl:a=e,c=2*n-t;break;case bl:a=1,c=n+s[1]-s[0];break;default:a=e-1,c=t}let l=(n-t)*.5,h=this.valueSize;this._weightPrev=l/(t-o),this._weightNext=l/(c-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,h=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,m=(n-t)/(s-t),g=m*m,x=g*m,p=-d*x+2*d*g-d*m,y=(1+d)*x+(-1.5-2*d)*g+(-.5+d)*m+1,S=(-1-f)*x+(1.5+f)*g+.5*m,E=f*x-f*g;for(let A=0;A!==o;++A)r[A]=p*a[h+A]+y*a[l+A]+S*a[c+A]+E*a[u+A];return r}},Ma=class extends Fi{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,h=(n-t)/(s-t),u=1-h;for(let d=0;d!==o;++d)r[d]=a[l+d]*u+a[c+d]*h;return r}},Sa=class extends Fi{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},on=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=ia(t,this.TimeBufferType),this.values=ia(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:ia(e.times,Array),values:ia(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Sa(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Ma(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new ba(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case Ws:t=this.InterpolantFactoryMethodDiscrete;break;case la:t=this.InterpolantFactoryMethodLinear;break;case sa:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return He("KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Ws;case this.InterpolantFactoryMethodLinear:return la;case this.InterpolantFactoryMethodSmooth:return sa}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e}return this}trim(e,t){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<e;)++r;for(;a!==-1&&n[a]>t;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(tt("KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,r=n.length;r===0&&(tt("KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let c=n[o];if(typeof c=="number"&&isNaN(c)){tt("KeyframeTrack: Time is not a valid number.",this,o,c),e=!1;break}if(a!==null&&a>c){tt("KeyframeTrack: Out of order keys.",this,o,c,a),e=!1;break}a=c}if(s!==void 0&&zu(s))for(let o=0,c=s.length;o!==c;++o){let l=s[o];if(isNaN(l)){tt("KeyframeTrack: Value is not a valid number.",this,o,l),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===sa,r=e.length-1,a=1;for(let o=1;o<r;++o){let c=!1,l=e[o],h=e[o+1];if(l!==h&&(o!==1||l!==e[0]))if(s)c=!0;else{let u=o*n,d=u-n,f=u+n;for(let m=0;m!==n;++m){let g=t[u+m];if(g!==t[d+m]||g!==t[f+m]){c=!0;break}}}if(c){if(o!==a){e[a]=e[o];let u=o*n,d=a*n;for(let f=0;f!==n;++f)t[d+f]=t[u+f]}++a}}if(r>0){e[a]=e[r];for(let o=r*n,c=a*n,l=0;l!==n;++l)t[c+l]=t[o+l];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,s}};on.prototype.ValueTypeName="";on.prototype.TimeBufferType=Float32Array;on.prototype.ValueBufferType=Float32Array;on.prototype.DefaultInterpolation=la;var fi=class extends on{constructor(e,t,n){super(e,t,n)}};fi.prototype.ValueTypeName="bool";fi.prototype.ValueBufferType=Array;fi.prototype.DefaultInterpolation=Ws;fi.prototype.InterpolantFactoryMethodLinear=void 0;fi.prototype.InterpolantFactoryMethodSmooth=void 0;var Ta=class extends on{constructor(e,t,n,s){super(e,t,n,s)}};Ta.prototype.ValueTypeName="color";var Ea=class extends on{constructor(e,t,n,s){super(e,t,n,s)}};Ea.prototype.ValueTypeName="number";var wa=class extends Fi{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=(n-t)/(s-t),l=e*o;for(let h=l+o;l!==h;l+=4)Xn.slerpFlat(r,0,a,l-o,a,l,c);return r}},mr=class extends on{constructor(e,t,n,s){super(e,t,n,s)}InterpolantFactoryMethodLinear(e){return new wa(this.times,this.values,this.getValueSize(),e)}};mr.prototype.ValueTypeName="quaternion";mr.prototype.InterpolantFactoryMethodSmooth=void 0;var pi=class extends on{constructor(e,t,n){super(e,t,n)}};pi.prototype.ValueTypeName="string";pi.prototype.ValueBufferType=Array;pi.prototype.DefaultInterpolation=Ws;pi.prototype.InterpolantFactoryMethodLinear=void 0;pi.prototype.InterpolantFactoryMethodSmooth=void 0;var Aa=class extends on{constructor(e,t,n,s){super(e,t,n,s)}};Aa.prototype.ValueTypeName="vector";var Ca=class{constructor(e,t,n){let s=this,r=!1,a=0,o=0,c,l=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return c?c(h):h},this.setURLModifier=function(h){return c=h,this},this.addHandler=function(h,u){return l.push(h,u),this},this.removeHandler=function(h){let u=l.indexOf(h);return u!==-1&&l.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=l.length;u<d;u+=2){let f=l[u],m=l[u+1];if(f.global&&(f.lastIndex=0),f.test(h))return m}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Ih=new Ca,Ra=class{constructor(e){this.manager=e!==void 0?e:Ih,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}};Ra.DEFAULT_MATERIAL_NAME="__DEFAULT";var bs=class extends It{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Ze(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}},xr=class extends bs{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(It.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ze(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}},gl=new _t,Oc=new L,Bc=new L,Ia=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Fe(512,512),this.mapType=Mn,this.map=null,this.mapPass=null,this.matrix=new _t,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new vs,this._frameExtents=new Fe(1,1),this._viewportCount=1,this._viewports=[new pt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,n=this.matrix;Oc.setFromMatrixPosition(e.matrixWorld),t.position.copy(Oc),Bc.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Bc),t.updateMatrixWorld(),gl.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(gl,t.coordinateSystem,t.reversedDepth),t.reversedDepth?n.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(gl)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}};var zc=new _t,Hs=new L,_l=new L,Tl=class extends Ia{constructor(){super(new zt(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new Fe(4,2),this._viewportCount=6,this._viewports=[new pt(2,1,1,1),new pt(0,1,1,1),new pt(3,1,1,1),new pt(1,1,1,1),new pt(3,0,1,1),new pt(1,0,1,1)],this._cubeDirections=[new L(1,0,0),new L(-1,0,0),new L(0,0,1),new L(0,0,-1),new L(0,1,0),new L(0,-1,0)],this._cubeUps=[new L(0,1,0),new L(0,1,0),new L(0,1,0),new L(0,1,0),new L(0,0,1),new L(0,0,-1)]}updateMatrices(e,t=0){let n=this.camera,s=this.matrix,r=e.distance||n.far;r!==n.far&&(n.far=r,n.updateProjectionMatrix()),Hs.setFromMatrixPosition(e.matrixWorld),n.position.copy(Hs),_l.copy(n.position),_l.add(this._cubeDirections[t]),n.up.copy(this._cubeUps[t]),n.lookAt(_l),n.updateMatrixWorld(),s.makeTranslation(-Hs.x,-Hs.y,-Hs.z),zc.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(zc,n.coordinateSystem,n.reversedDepth)}},mi=class extends bs{constructor(e,t,n=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new Tl}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}},gr=class extends er{constructor(e=-1,t=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-e,a=n+e,o=s+t,c=s-t;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,a=r+l*this.view.width,o-=h*this.view.offsetY,c=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},El=class extends Ia{constructor(){super(new gr(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},_r=class extends bs{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(It.DEFAULT_UP),this.updateMatrix(),this.target=new It,this.shadow=new El}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}};var Pa=class extends zt{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}};var Hl="\\[\\]\\.:\\/",ku=new RegExp("["+Hl+"]","g"),Wl="[^"+Hl+"]",Vu="[^"+Hl.replace("\\.","")+"]",Gu=/((?:WC+[\/:])*)/.source.replace("WC",Wl),Hu=/(WCOD+)?/.source.replace("WCOD",Vu),Wu=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Wl),Xu=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Wl),qu=new RegExp("^"+Gu+Hu+Wu+Xu+"$"),Yu=["material","materials","bones","map"],wl=class{constructor(e,t,n){let s=n||Tt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},Tt=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(ku,"")}static parseTrackName(e){let t=qu.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);Yu.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===t||o.uuid===t)return o;let c=n(o.children);if(c)return c}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){He("PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=t.objectIndex;switch(n){case"materials":if(!e.material){tt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){tt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){tt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===l){l=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){tt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){tt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){tt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(l!==void 0){if(e[l]===void 0){tt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[l]}}let a=e[s];if(a===void 0){let l=t.nodeName;tt("PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){tt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){tt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(c=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Tt.Composite=wl;Tt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Tt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Tt.prototype.GetterByBindingType=[Tt.prototype._getValue_direct,Tt.prototype._getValue_array,Tt.prototype._getValue_arrayElement,Tt.prototype._getValue_toArray];Tt.prototype.SetterByBindingTypeAndVersioning=[[Tt.prototype._setValue_direct,Tt.prototype._setValue_direct_setNeedsUpdate,Tt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Tt.prototype._setValue_array,Tt.prototype._setValue_array_setNeedsUpdate,Tt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Tt.prototype._setValue_arrayElement,Tt.prototype._setValue_arrayElement_setNeedsUpdate,Tt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Tt.prototype._setValue_fromArray,Tt.prototype._setValue_fromArray_setNeedsUpdate,Tt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Ym=new Float32Array(1);function Xl(i,e,t,n){let s=$u(n);switch(t){case Nl:return i*e;case $a:return i*e/s.components*s.byteLength;case Za:return i*e/s.components*s.byteLength;case Ja:return i*e*2/s.components*s.byteLength;case Ka:return i*e*2/s.components*s.byteLength;case Ol:return i*e*3/s.components*s.byteLength;case dn:return i*e*4/s.components*s.byteLength;case Qa:return i*e*4/s.components*s.byteLength;case br:case Mr:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Sr:case Tr:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case eo:case no:return Math.max(i,16)*Math.max(e,8)/4;case ja:case to:return Math.max(i,8)*Math.max(e,8)/2;case io:case so:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case ro:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case ao:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case oo:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case lo:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case co:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case ho:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case uo:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case fo:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case po:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case mo:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case xo:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case go:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case _o:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case vo:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case yo:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case bo:case Mo:case So:return Math.ceil(i/4)*Math.ceil(e/4)*16;case To:case Eo:return Math.ceil(i/4)*Math.ceil(e/4)*8;case wo:case Ao:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function $u(i){switch(i){case Mn:case Ll:return{byteLength:1,components:1};case Ms:case Dl:case Bi:return{byteLength:2,components:1};case qa:case Ya:return{byteLength:2,components:4};case gi:case Xa:case Sn:return{byteLength:4,components:1};case Ul:case Fl:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__!="undefined"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"181"}}));typeof window!="undefined"&&(window.__THREE__?He("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="181");function jh(){let i=null,e=!1,t=null,n=null;function s(r,a){t(r,a),n=i.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function Ju(i){let e=new WeakMap;function t(o,c){let l=o.array,h=o.usage,u=l.byteLength,d=i.createBuffer();i.bindBuffer(c,d),i.bufferData(c,l,h),o.onUploadCallback();let f;if(l instanceof Float32Array)f=i.FLOAT;else if(typeof Float16Array!="undefined"&&l instanceof Float16Array)f=i.HALF_FLOAT;else if(l instanceof Uint16Array)o.isFloat16BufferAttribute?f=i.HALF_FLOAT:f=i.UNSIGNED_SHORT;else if(l instanceof Int16Array)f=i.SHORT;else if(l instanceof Uint32Array)f=i.UNSIGNED_INT;else if(l instanceof Int32Array)f=i.INT;else if(l instanceof Int8Array)f=i.BYTE;else if(l instanceof Uint8Array)f=i.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)f=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:d,type:f,bytesPerElement:l.BYTES_PER_ELEMENT,version:o.version,size:u}}function n(o,c,l){let h=c.array,u=c.updateRanges;if(i.bindBuffer(l,o),u.length===0)i.bufferSubData(l,0,h);else{u.sort((f,m)=>f.start-m.start);let d=0;for(let f=1;f<u.length;f++){let m=u[d],g=u[f];g.start<=m.start+m.count+1?m.count=Math.max(m.count,g.start+g.count-m.start):(++d,u[d]=g)}u.length=d+1;for(let f=0,m=u.length;f<m;f++){let g=u[f];i.bufferSubData(l,g.start*h.BYTES_PER_ELEMENT,h,g.start,g.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let c=e.get(o);c&&(i.deleteBuffer(c.buffer),e.delete(o))}function a(o,c){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let h=e.get(o);(!h||h.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let l=e.get(o);if(l===void 0)e.set(o,t(o,c));else if(l.version<o.version){if(l.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,o,c),l.version=o.version}}return{get:s,remove:r,update:a}}var Ku=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Qu=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,ju=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,ed=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,td=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,nd=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,id=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,sd=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,rd=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,ad=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,od=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,ld=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,cd=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,hd=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,ud=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,dd=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,fd=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,pd=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,md=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,xd=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,gd=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,_d=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,vd=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,yd=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,bd=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Md=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,Sd=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Td=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Ed=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,wd=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Ad="gl_FragColor = linearToOutputTexel( gl_FragColor );",Cd=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Rd=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,Id=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,Pd=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Ld=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Dd=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Ud=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Fd=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Nd=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Od=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Bd=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,zd=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,kd=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Vd=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Gd=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,Hd=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,Wd=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Xd=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,qd=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Yd=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,$d=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Zd=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 uv = vec2( roughness, dotNV );
	return texture2D( dfgLUT, uv ).rg;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
vec3 BRDF_GGX_Multiscatter( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 singleScatter = BRDF_GGX( lightDir, viewDir, normal, material );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 dfgV = DFGApprox( vec3(0.0, 0.0, 1.0), vec3(sqrt(1.0 - dotNV * dotNV), 0.0, dotNV), material.roughness );
	vec2 dfgL = DFGApprox( vec3(0.0, 0.0, 1.0), vec3(sqrt(1.0 - dotNL * dotNL), 0.0, dotNL), material.roughness );
	vec3 FssEss_V = material.specularColor * dfgV.x + material.specularF90 * dfgV.y;
	vec3 FssEss_L = material.specularColor * dfgL.x + material.specularF90 * dfgL.y;
	float Ess_V = dfgV.x + dfgV.y;
	float Ess_L = dfgL.x + dfgL.y;
	float Ems_V = 1.0 - Ess_V;
	float Ems_L = 1.0 - Ess_L;
	vec3 Favg = material.specularColor + ( 1.0 - material.specularColor ) * 0.047619;
	vec3 Fms = FssEss_V * FssEss_L * Favg / ( 1.0 - Ems_V * Ems_L * Favg * Favg + EPSILON );
	float compensationFactor = Ems_V * Ems_L;
	vec3 multiScatter = Fms * compensationFactor;
	return singleScatter + multiScatter;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX_Multiscatter( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Jd=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Kd=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Qd=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,jd=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,ef=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,tf=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,nf=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,sf=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,rf=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,af=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,of=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,lf=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,cf=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,hf=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,uf=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,df=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,ff=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,pf=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,mf=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,xf=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,gf=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,_f=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,vf=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,yf=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,bf=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Mf=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Sf=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Tf=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Ef=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,wf=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,Af=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Cf=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Rf=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,If=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Pf=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Lf=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Df=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		float depth = unpackRGBAToDepth( texture2D( depths, uv ) );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			return step( depth, compare );
		#else
			return step( compare, depth );
		#endif
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow( sampler2D shadow, vec2 uv, float compare ) {
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			float hard_shadow = step( distribution.x, compare );
		#else
			float hard_shadow = step( compare, distribution.x );
		#endif
		if ( hard_shadow != 1.0 ) {
			float distance = compare - distribution.x;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,Uf=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Ff=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Nf=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Of=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Bf=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,zf=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,kf=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Vf=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Gf=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Hf=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Wf=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Xf=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,qf=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Yf=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,$f=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Zf=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Jf=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Kf=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Qf=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,jf=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,ep=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,tp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,np=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ip=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,sp=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,rp=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,ap=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,op=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,lp=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cp=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,hp=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,up=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,dp=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,fp=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,pp=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,mp=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,xp=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,gp=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,_p=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,vp=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,yp=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,bp=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Mp=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Sp=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Tp=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ep=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,wp=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Ap=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Cp=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Rp=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Ip=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Ke={alphahash_fragment:Ku,alphahash_pars_fragment:Qu,alphamap_fragment:ju,alphamap_pars_fragment:ed,alphatest_fragment:td,alphatest_pars_fragment:nd,aomap_fragment:id,aomap_pars_fragment:sd,batching_pars_vertex:rd,batching_vertex:ad,begin_vertex:od,beginnormal_vertex:ld,bsdfs:cd,iridescence_fragment:hd,bumpmap_pars_fragment:ud,clipping_planes_fragment:dd,clipping_planes_pars_fragment:fd,clipping_planes_pars_vertex:pd,clipping_planes_vertex:md,color_fragment:xd,color_pars_fragment:gd,color_pars_vertex:_d,color_vertex:vd,common:yd,cube_uv_reflection_fragment:bd,defaultnormal_vertex:Md,displacementmap_pars_vertex:Sd,displacementmap_vertex:Td,emissivemap_fragment:Ed,emissivemap_pars_fragment:wd,colorspace_fragment:Ad,colorspace_pars_fragment:Cd,envmap_fragment:Rd,envmap_common_pars_fragment:Id,envmap_pars_fragment:Pd,envmap_pars_vertex:Ld,envmap_physical_pars_fragment:Hd,envmap_vertex:Dd,fog_vertex:Ud,fog_pars_vertex:Fd,fog_fragment:Nd,fog_pars_fragment:Od,gradientmap_pars_fragment:Bd,lightmap_pars_fragment:zd,lights_lambert_fragment:kd,lights_lambert_pars_fragment:Vd,lights_pars_begin:Gd,lights_toon_fragment:Wd,lights_toon_pars_fragment:Xd,lights_phong_fragment:qd,lights_phong_pars_fragment:Yd,lights_physical_fragment:$d,lights_physical_pars_fragment:Zd,lights_fragment_begin:Jd,lights_fragment_maps:Kd,lights_fragment_end:Qd,logdepthbuf_fragment:jd,logdepthbuf_pars_fragment:ef,logdepthbuf_pars_vertex:tf,logdepthbuf_vertex:nf,map_fragment:sf,map_pars_fragment:rf,map_particle_fragment:af,map_particle_pars_fragment:of,metalnessmap_fragment:lf,metalnessmap_pars_fragment:cf,morphinstance_vertex:hf,morphcolor_vertex:uf,morphnormal_vertex:df,morphtarget_pars_vertex:ff,morphtarget_vertex:pf,normal_fragment_begin:mf,normal_fragment_maps:xf,normal_pars_fragment:gf,normal_pars_vertex:_f,normal_vertex:vf,normalmap_pars_fragment:yf,clearcoat_normal_fragment_begin:bf,clearcoat_normal_fragment_maps:Mf,clearcoat_pars_fragment:Sf,iridescence_pars_fragment:Tf,opaque_fragment:Ef,packing:wf,premultiplied_alpha_fragment:Af,project_vertex:Cf,dithering_fragment:Rf,dithering_pars_fragment:If,roughnessmap_fragment:Pf,roughnessmap_pars_fragment:Lf,shadowmap_pars_fragment:Df,shadowmap_pars_vertex:Uf,shadowmap_vertex:Ff,shadowmask_pars_fragment:Nf,skinbase_vertex:Of,skinning_pars_vertex:Bf,skinning_vertex:zf,skinnormal_vertex:kf,specularmap_fragment:Vf,specularmap_pars_fragment:Gf,tonemapping_fragment:Hf,tonemapping_pars_fragment:Wf,transmission_fragment:Xf,transmission_pars_fragment:qf,uv_pars_fragment:Yf,uv_pars_vertex:$f,uv_vertex:Zf,worldpos_vertex:Jf,background_vert:Kf,background_frag:Qf,backgroundCube_vert:jf,backgroundCube_frag:ep,cube_vert:tp,cube_frag:np,depth_vert:ip,depth_frag:sp,distanceRGBA_vert:rp,distanceRGBA_frag:ap,equirect_vert:op,equirect_frag:lp,linedashed_vert:cp,linedashed_frag:hp,meshbasic_vert:up,meshbasic_frag:dp,meshlambert_vert:fp,meshlambert_frag:pp,meshmatcap_vert:mp,meshmatcap_frag:xp,meshnormal_vert:gp,meshnormal_frag:_p,meshphong_vert:vp,meshphong_frag:yp,meshphysical_vert:bp,meshphysical_frag:Mp,meshtoon_vert:Sp,meshtoon_frag:Tp,points_vert:Ep,points_frag:wp,shadow_vert:Ap,shadow_frag:Cp,sprite_vert:Rp,sprite_frag:Ip},pe={common:{diffuse:{value:new Ze(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new $e},alphaMap:{value:null},alphaMapTransform:{value:new $e},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new $e}},envmap:{envMap:{value:null},envMapRotation:{value:new $e},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new $e}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new $e}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new $e},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new $e},normalScale:{value:new Fe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new $e},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new $e}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new $e}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new $e}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ze(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Ze(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new $e},alphaTest:{value:0},uvTransform:{value:new $e}},sprite:{diffuse:{value:new Ze(16777215)},opacity:{value:1},center:{value:new Fe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new $e},alphaMap:{value:null},alphaMapTransform:{value:new $e},alphaTest:{value:0}}},Dn={basic:{uniforms:Xt([pe.common,pe.specularmap,pe.envmap,pe.aomap,pe.lightmap,pe.fog]),vertexShader:Ke.meshbasic_vert,fragmentShader:Ke.meshbasic_frag},lambert:{uniforms:Xt([pe.common,pe.specularmap,pe.envmap,pe.aomap,pe.lightmap,pe.emissivemap,pe.bumpmap,pe.normalmap,pe.displacementmap,pe.fog,pe.lights,{emissive:{value:new Ze(0)}}]),vertexShader:Ke.meshlambert_vert,fragmentShader:Ke.meshlambert_frag},phong:{uniforms:Xt([pe.common,pe.specularmap,pe.envmap,pe.aomap,pe.lightmap,pe.emissivemap,pe.bumpmap,pe.normalmap,pe.displacementmap,pe.fog,pe.lights,{emissive:{value:new Ze(0)},specular:{value:new Ze(1118481)},shininess:{value:30}}]),vertexShader:Ke.meshphong_vert,fragmentShader:Ke.meshphong_frag},standard:{uniforms:Xt([pe.common,pe.envmap,pe.aomap,pe.lightmap,pe.emissivemap,pe.bumpmap,pe.normalmap,pe.displacementmap,pe.roughnessmap,pe.metalnessmap,pe.fog,pe.lights,{emissive:{value:new Ze(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Ke.meshphysical_vert,fragmentShader:Ke.meshphysical_frag},toon:{uniforms:Xt([pe.common,pe.aomap,pe.lightmap,pe.emissivemap,pe.bumpmap,pe.normalmap,pe.displacementmap,pe.gradientmap,pe.fog,pe.lights,{emissive:{value:new Ze(0)}}]),vertexShader:Ke.meshtoon_vert,fragmentShader:Ke.meshtoon_frag},matcap:{uniforms:Xt([pe.common,pe.bumpmap,pe.normalmap,pe.displacementmap,pe.fog,{matcap:{value:null}}]),vertexShader:Ke.meshmatcap_vert,fragmentShader:Ke.meshmatcap_frag},points:{uniforms:Xt([pe.points,pe.fog]),vertexShader:Ke.points_vert,fragmentShader:Ke.points_frag},dashed:{uniforms:Xt([pe.common,pe.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Ke.linedashed_vert,fragmentShader:Ke.linedashed_frag},depth:{uniforms:Xt([pe.common,pe.displacementmap]),vertexShader:Ke.depth_vert,fragmentShader:Ke.depth_frag},normal:{uniforms:Xt([pe.common,pe.bumpmap,pe.normalmap,pe.displacementmap,{opacity:{value:1}}]),vertexShader:Ke.meshnormal_vert,fragmentShader:Ke.meshnormal_frag},sprite:{uniforms:Xt([pe.sprite,pe.fog]),vertexShader:Ke.sprite_vert,fragmentShader:Ke.sprite_frag},background:{uniforms:{uvTransform:{value:new $e},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Ke.background_vert,fragmentShader:Ke.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new $e}},vertexShader:Ke.backgroundCube_vert,fragmentShader:Ke.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Ke.cube_vert,fragmentShader:Ke.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Ke.equirect_vert,fragmentShader:Ke.equirect_frag},distanceRGBA:{uniforms:Xt([pe.common,pe.displacementmap,{referencePosition:{value:new L},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Ke.distanceRGBA_vert,fragmentShader:Ke.distanceRGBA_frag},shadow:{uniforms:Xt([pe.lights,pe.fog,{color:{value:new Ze(0)},opacity:{value:1}}]),vertexShader:Ke.shadow_vert,fragmentShader:Ke.shadow_frag}};Dn.physical={uniforms:Xt([Dn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new $e},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new $e},clearcoatNormalScale:{value:new Fe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new $e},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new $e},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new $e},sheen:{value:0},sheenColor:{value:new Ze(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new $e},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new $e},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new $e},transmissionSamplerSize:{value:new Fe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new $e},attenuationDistance:{value:0},attenuationColor:{value:new Ze(0)},specularColor:{value:new Ze(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new $e},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new $e},anisotropyVector:{value:new Fe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new $e}}]),vertexShader:Ke.meshphysical_vert,fragmentShader:Ke.meshphysical_frag};var Ro={r:0,b:0,g:0},ki=new un,Pp=new _t;function Lp(i,e,t,n,s,r,a){let o=new Ze(0),c=r===!0?0:1,l,h,u=null,d=0,f=null;function m(S){let E=S.isScene===!0?S.background:null;return E&&E.isTexture&&(E=(S.backgroundBlurriness>0?t:e).get(E)),E}function g(S){let E=!1,A=m(S);A===null?p(o,c):A&&A.isColor&&(p(A,1),E=!0);let T=i.xr.getEnvironmentBlendMode();T==="additive"?n.buffers.color.setClear(0,0,0,1,a):T==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(i.autoClear||E)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function x(S,E){let A=m(E);A&&(A.isCubeTexture||A.mapping===vr)?(h===void 0&&(h=new Ne(new Jt(1,1,1),new jt({name:"BackgroundCubeMaterial",uniforms:zi(Dn.backgroundCube.uniforms),vertexShader:Dn.backgroundCube.vertexShader,fragmentShader:Dn.backgroundCube.fragmentShader,side:kt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(T,C,D){this.matrixWorld.copyPosition(D.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),ki.copy(E.backgroundRotation),ki.x*=-1,ki.y*=-1,ki.z*=-1,A.isCubeTexture&&A.isRenderTargetTexture===!1&&(ki.y*=-1,ki.z*=-1),h.material.uniforms.envMap.value=A,h.material.uniforms.flipEnvMap.value=A.isCubeTexture&&A.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=E.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=E.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(Pp.makeRotationFromEuler(ki)),h.material.toneMapped=ot.getTransfer(A.colorSpace)!==mt,(u!==A||d!==A.version||f!==i.toneMapping)&&(h.material.needsUpdate=!0,u=A,d=A.version,f=i.toneMapping),h.layers.enableAll(),S.unshift(h,h.geometry,h.material,0,0,null)):A&&A.isTexture&&(l===void 0&&(l=new Ne(new an(2,2),new jt({name:"BackgroundMaterial",uniforms:zi(Dn.background.uniforms),vertexShader:Dn.background.vertexShader,fragmentShader:Dn.background.fragmentShader,side:Hn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(l)),l.material.uniforms.t2D.value=A,l.material.uniforms.backgroundIntensity.value=E.backgroundIntensity,l.material.toneMapped=ot.getTransfer(A.colorSpace)!==mt,A.matrixAutoUpdate===!0&&A.updateMatrix(),l.material.uniforms.uvTransform.value.copy(A.matrix),(u!==A||d!==A.version||f!==i.toneMapping)&&(l.material.needsUpdate=!0,u=A,d=A.version,f=i.toneMapping),l.layers.enableAll(),S.unshift(l,l.geometry,l.material,0,0,null))}function p(S,E){S.getRGB(Ro,Vl(i)),n.buffers.color.setClear(Ro.r,Ro.g,Ro.b,E,a)}function y(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return o},setClearColor:function(S,E=1){o.set(S),c=E,p(o,c)},getClearAlpha:function(){return c},setClearAlpha:function(S){c=S,p(o,c)},render:g,addToRenderList:x,dispose:y}}function Dp(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=d(null),r=s,a=!1;function o(_,R,F,z,G){let $=!1,X=u(z,F,R);r!==X&&(r=X,l(r.object)),$=f(_,z,F,G),$&&m(_,z,F,G),G!==null&&e.update(G,i.ELEMENT_ARRAY_BUFFER),($||a)&&(a=!1,E(_,R,F,z),G!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(G).buffer))}function c(){return i.createVertexArray()}function l(_){return i.bindVertexArray(_)}function h(_){return i.deleteVertexArray(_)}function u(_,R,F){let z=F.wireframe===!0,G=n[_.id];G===void 0&&(G={},n[_.id]=G);let $=G[R.id];$===void 0&&($={},G[R.id]=$);let X=$[z];return X===void 0&&(X=d(c()),$[z]=X),X}function d(_){let R=[],F=[],z=[];for(let G=0;G<t;G++)R[G]=0,F[G]=0,z[G]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:R,enabledAttributes:F,attributeDivisors:z,object:_,attributes:{},index:null}}function f(_,R,F,z){let G=r.attributes,$=R.attributes,X=0,re=F.getAttributes();for(let H in re)if(re[H].location>=0){let oe=G[H],Oe=$[H];if(Oe===void 0&&(H==="instanceMatrix"&&_.instanceMatrix&&(Oe=_.instanceMatrix),H==="instanceColor"&&_.instanceColor&&(Oe=_.instanceColor)),oe===void 0||oe.attribute!==Oe||Oe&&oe.data!==Oe.data)return!0;X++}return r.attributesNum!==X||r.index!==z}function m(_,R,F,z){let G={},$=R.attributes,X=0,re=F.getAttributes();for(let H in re)if(re[H].location>=0){let oe=$[H];oe===void 0&&(H==="instanceMatrix"&&_.instanceMatrix&&(oe=_.instanceMatrix),H==="instanceColor"&&_.instanceColor&&(oe=_.instanceColor));let Oe={};Oe.attribute=oe,oe&&oe.data&&(Oe.data=oe.data),G[H]=Oe,X++}r.attributes=G,r.attributesNum=X,r.index=z}function g(){let _=r.newAttributes;for(let R=0,F=_.length;R<F;R++)_[R]=0}function x(_){p(_,0)}function p(_,R){let F=r.newAttributes,z=r.enabledAttributes,G=r.attributeDivisors;F[_]=1,z[_]===0&&(i.enableVertexAttribArray(_),z[_]=1),G[_]!==R&&(i.vertexAttribDivisor(_,R),G[_]=R)}function y(){let _=r.newAttributes,R=r.enabledAttributes;for(let F=0,z=R.length;F<z;F++)R[F]!==_[F]&&(i.disableVertexAttribArray(F),R[F]=0)}function S(_,R,F,z,G,$,X){X===!0?i.vertexAttribIPointer(_,R,F,G,$):i.vertexAttribPointer(_,R,F,z,G,$)}function E(_,R,F,z){g();let G=z.attributes,$=F.getAttributes(),X=R.defaultAttributeValues;for(let re in $){let H=$[re];if(H.location>=0){let ae=G[re];if(ae===void 0&&(re==="instanceMatrix"&&_.instanceMatrix&&(ae=_.instanceMatrix),re==="instanceColor"&&_.instanceColor&&(ae=_.instanceColor)),ae!==void 0){let oe=ae.normalized,Oe=ae.itemSize,qe=e.get(ae);if(qe===void 0)continue;let st=qe.buffer,ut=qe.type,dt=qe.bytesPerElement,Y=ut===i.INT||ut===i.UNSIGNED_INT||ae.gpuType===Xa;if(ae.isInterleavedBufferAttribute){let K=ae.data,ye=K.stride,We=ae.offset;if(K.isInstancedInterleavedBuffer){for(let Ee=0;Ee<H.locationSize;Ee++)p(H.location+Ee,K.meshPerAttribute);_.isInstancedMesh!==!0&&z._maxInstanceCount===void 0&&(z._maxInstanceCount=K.meshPerAttribute*K.count)}else for(let Ee=0;Ee<H.locationSize;Ee++)x(H.location+Ee);i.bindBuffer(i.ARRAY_BUFFER,st);for(let Ee=0;Ee<H.locationSize;Ee++)S(H.location+Ee,Oe/H.locationSize,ut,oe,ye*dt,(We+Oe/H.locationSize*Ee)*dt,Y)}else{if(ae.isInstancedBufferAttribute){for(let K=0;K<H.locationSize;K++)p(H.location+K,ae.meshPerAttribute);_.isInstancedMesh!==!0&&z._maxInstanceCount===void 0&&(z._maxInstanceCount=ae.meshPerAttribute*ae.count)}else for(let K=0;K<H.locationSize;K++)x(H.location+K);i.bindBuffer(i.ARRAY_BUFFER,st);for(let K=0;K<H.locationSize;K++)S(H.location+K,Oe/H.locationSize,ut,oe,Oe*dt,Oe/H.locationSize*K*dt,Y)}}else if(X!==void 0){let oe=X[re];if(oe!==void 0)switch(oe.length){case 2:i.vertexAttrib2fv(H.location,oe);break;case 3:i.vertexAttrib3fv(H.location,oe);break;case 4:i.vertexAttrib4fv(H.location,oe);break;default:i.vertexAttrib1fv(H.location,oe)}}}}y()}function A(){D();for(let _ in n){let R=n[_];for(let F in R){let z=R[F];for(let G in z)h(z[G].object),delete z[G];delete R[F]}delete n[_]}}function T(_){if(n[_.id]===void 0)return;let R=n[_.id];for(let F in R){let z=R[F];for(let G in z)h(z[G].object),delete z[G];delete R[F]}delete n[_.id]}function C(_){for(let R in n){let F=n[R];if(F[_.id]===void 0)continue;let z=F[_.id];for(let G in z)h(z[G].object),delete z[G];delete F[_.id]}}function D(){b(),a=!0,r!==s&&(r=s,l(r.object))}function b(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:D,resetDefaultState:b,dispose:A,releaseStatesOfGeometry:T,releaseStatesOfProgram:C,initAttributes:g,enableAttribute:x,disableUnusedAttributes:y}}function Up(i,e,t){let n;function s(l){n=l}function r(l,h){i.drawArrays(n,l,h),t.update(h,n,1)}function a(l,h,u){u!==0&&(i.drawArraysInstanced(n,l,h,u),t.update(h,n,u))}function o(l,h,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,h,0,u);let f=0;for(let m=0;m<u;m++)f+=h[m];t.update(f,n,1)}function c(l,h,u,d){if(u===0)return;let f=e.get("WEBGL_multi_draw");if(f===null)for(let m=0;m<l.length;m++)a(l[m],h[m],d[m]);else{f.multiDrawArraysInstancedWEBGL(n,l,0,h,0,d,0,u);let m=0;for(let g=0;g<u;g++)m+=h[g]*d[g];t.update(m,n,1)}}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=c}function Fp(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let C=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(C.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(C){return!(C!==dn&&n.convert(C)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(C){let D=C===Bi&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(C!==Mn&&n.convert(C)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&C!==Sn&&!D)}function c(C){if(C==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";C="mediump"}return C==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=t.precision!==void 0?t.precision:"highp",h=c(l);h!==l&&(He("WebGLRenderer:",l,"not supported, using",h,"instead."),l=h);let u=t.logarithmicDepthBuffer===!0,d=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),f=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),m=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_TEXTURE_SIZE),x=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),p=i.getParameter(i.MAX_VERTEX_ATTRIBS),y=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),S=i.getParameter(i.MAX_VARYING_VECTORS),E=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),A=m>0,T=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:a,textureTypeReadable:o,precision:l,logarithmicDepthBuffer:u,reversedDepthBuffer:d,maxTextures:f,maxVertexTextures:m,maxTextureSize:g,maxCubemapSize:x,maxAttributes:p,maxVertexUniforms:y,maxVaryings:S,maxFragmentUniforms:E,vertexTextures:A,maxSamples:T}}function Np(i){let e=this,t=null,n=0,s=!1,r=!1,a=new wn,o=new $e,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){let f=u.length!==0||d||n!==0||s;return s=d,n=u.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){t=h(u,d,0)},this.setState=function(u,d,f){let m=u.clippingPlanes,g=u.clipIntersection,x=u.clipShadows,p=i.get(u);if(!s||m===null||m.length===0||r&&!x)r?h(null):l();else{let y=r?0:n,S=y*4,E=p.clippingState||null;c.value=E,E=h(m,d,S,f);for(let A=0;A!==S;++A)E[A]=t[A];p.clippingState=E,this.numIntersection=g?this.numPlanes:0,this.numPlanes+=y}};function l(){c.value!==t&&(c.value=t,c.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(u,d,f,m){let g=u!==null?u.length:0,x=null;if(g!==0){if(x=c.value,m!==!0||x===null){let p=f+g*4,y=d.matrixWorldInverse;o.getNormalMatrix(y),(x===null||x.length<p)&&(x=new Float32Array(p));for(let S=0,E=f;S!==g;++S,E+=4)a.copy(u[S]).applyMatrix4(y,o),a.normal.toArray(x,E),x[E+3]=a.constant}c.value=x,c.needsUpdate=!0}return e.numPlanes=g,e.numIntersection=0,x}}function Op(i){let e=new WeakMap;function t(a,o){return o===Ga?a.mapping=Ni:o===Ha&&(a.mapping=Oi),a}function n(a){if(a&&a.isTexture){let o=a.mapping;if(o===Ga||o===Ha)if(e.has(a)){let c=e.get(a).texture;return t(c,a.mapping)}else{let c=a.image;if(c&&c.height>0){let l=new ma(c.height);return l.fromEquirectangularTexture(i,a),e.set(a,l),a.addEventListener("dispose",s),t(l.texture,a.mapping)}else return null}}return a}function s(a){let o=a.target;o.removeEventListener("dispose",s);let c=e.get(o);c!==void 0&&(e.delete(o),c.dispose())}function r(){e=new WeakMap}return{get:n,dispose:r}}var _i=4,Ph=[.125,.215,.35,.446,.526,.582],Gi=20,Bp=512,Er=new gr,Lh=new Ze,ql=null,Yl=0,$l=0,Zl=!1,zp=new L,As=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._sigmas=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(e,t=0,n=.1,s=100,r={}){let{size:a=256,position:o=zp}=r;ql=this._renderer.getRenderTarget(),Yl=this._renderer.getActiveCubeFace(),$l=this._renderer.getActiveMipmapLevel(),Zl=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let c=this._allocateTargets();return c.depthBuffer=!0,this._sceneToCubeUV(e,n,s,c,o),t>0&&this._blur(c,0,0,t),this._applyPMREM(c),this._cleanup(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Fh(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Uh(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodMeshes.length;e++)this._lodMeshes[e].geometry.dispose()}_cleanup(e){this._renderer.setRenderTarget(ql,Yl,$l),this._renderer.xr.enabled=Zl,e.scissorTest=!1,Es(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===Ni||e.mapping===Oi?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),ql=this._renderer.getRenderTarget(),Yl=this._renderer.getActiveCubeFace(),$l=this._renderer.getActiveMipmapLevel(),Zl=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:rn,minFilter:rn,generateMipmaps:!1,type:Bi,format:dn,colorSpace:Ii,depthBuffer:!1},s=Dh(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Dh(e,t,n);let{_lodMax:r}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods,sigmas:this._sigmas}=kp(r)),this._blurMaterial=Gp(r,e,t)}return s}_compileMaterial(e){let t=new Ne(new wt,e);this._renderer.compile(t,Er)}_sceneToCubeUV(e,t,n,s,r){let c=new zt(90,1,t,n),l=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],u=this._renderer,d=u.autoClear,f=u.toneMapping;u.getClearColor(Lh),u.toneMapping=$n,u.autoClear=!1,u.state.buffers.depth.getReversed()&&(u.setRenderTarget(s),u.clearDepth(),u.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new Ne(new Jt,new Yn({name:"PMREM.Background",side:kt,depthWrite:!1,depthTest:!1})));let g=this._backgroundBox,x=g.material,p=!1,y=e.background;y?y.isColor&&(x.color.copy(y),e.background=null,p=!0):(x.color.copy(Lh),p=!0);for(let S=0;S<6;S++){let E=S%3;E===0?(c.up.set(0,l[S],0),c.position.set(r.x,r.y,r.z),c.lookAt(r.x+h[S],r.y,r.z)):E===1?(c.up.set(0,0,l[S]),c.position.set(r.x,r.y,r.z),c.lookAt(r.x,r.y+h[S],r.z)):(c.up.set(0,l[S],0),c.position.set(r.x,r.y,r.z),c.lookAt(r.x,r.y,r.z+h[S]));let A=this._cubeSize;Es(s,E*A,S>2?A:0,A,A),u.setRenderTarget(s),p&&u.render(g,c),u.render(e,c)}u.toneMapping=f,u.autoClear=d,e.background=y}_textureToCubeUV(e,t){let n=this._renderer,s=e.mapping===Ni||e.mapping===Oi;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Fh()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Uh());let r=s?this._cubemapMaterial:this._equirectMaterial,a=this._lodMeshes[0];a.material=r;let o=r.uniforms;o.envMap.value=e;let c=this._cubeSize;Es(t,0,0,3*c,2*c),n.setRenderTarget(t),n.render(a,Er)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let s=this._lodMeshes.length;for(let r=1;r<s;r++)this._applyGGXFilter(e,r-1,r);t.autoClear=n}_applyGGXFilter(e,t,n){let s=this._renderer,r=this._pingPongRenderTarget;if(this._ggxMaterial===null){let y=3*Math.max(this._cubeSize,16),S=4*this._cubeSize;this._ggxMaterial=Vp(this._lodMax,y,S)}let a=this._ggxMaterial,o=this._lodMeshes[n];o.material=a;let c=a.uniforms,l=n/(this._lodMeshes.length-1),h=t/(this._lodMeshes.length-1),u=Math.sqrt(l*l-h*h),d=.05+l*.95,f=u*d,{_lodMax:m}=this,g=this._sizeLods[n],x=3*g*(n>m-_i?n-m+_i:0),p=4*(this._cubeSize-g);c.envMap.value=e.texture,c.roughness.value=f,c.mipInt.value=m-t,Es(r,x,p,3*g,2*g),s.setRenderTarget(r),s.render(o,Er),c.envMap.value=r.texture,c.roughness.value=0,c.mipInt.value=m-n,Es(e,x,p,3*g,2*g),s.setRenderTarget(e),s.render(o,Er)}_blur(e,t,n,s,r){let a=this._pingPongRenderTarget;this._halfBlur(e,a,t,n,s,"latitudinal",r),this._halfBlur(a,e,n,n,s,"longitudinal",r)}_halfBlur(e,t,n,s,r,a,o){let c=this._renderer,l=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&tt("blur direction must be either latitudinal or longitudinal!");let h=3,u=this._lodMeshes[s];u.material=l;let d=l.uniforms,f=this._sizeLods[n]-1,m=isFinite(r)?Math.PI/(2*f):2*Math.PI/(2*Gi-1),g=r/m,x=isFinite(r)?1+Math.floor(h*g):Gi;x>Gi&&He(`sigmaRadians, ${r}, is too large and will clip, as it requested ${x} samples when the maximum is set to ${Gi}`);let p=[],y=0;for(let C=0;C<Gi;++C){let D=C/g,b=Math.exp(-D*D/2);p.push(b),C===0?y+=b:C<x&&(y+=2*b)}for(let C=0;C<p.length;C++)p[C]=p[C]/y;d.envMap.value=e.texture,d.samples.value=x,d.weights.value=p,d.latitudinal.value=a==="latitudinal",o&&(d.poleAxis.value=o);let{_lodMax:S}=this;d.dTheta.value=m,d.mipInt.value=S-n;let E=this._sizeLods[s],A=3*E*(s>S-_i?s-S+_i:0),T=4*(this._cubeSize-E);Es(t,A,T,3*E,2*E),c.setRenderTarget(t),c.render(u,Er)}};function kp(i){let e=[],t=[],n=[],s=i,r=i-_i+1+Ph.length;for(let a=0;a<r;a++){let o=Math.pow(2,s);e.push(o);let c=1/o;a>i-_i?c=Ph[a-i+_i-1]:a===0&&(c=0),t.push(c);let l=1/(o-2),h=-l,u=1+l,d=[h,h,u,h,u,u,h,h,u,u,h,u],f=6,m=6,g=3,x=2,p=1,y=new Float32Array(g*m*f),S=new Float32Array(x*m*f),E=new Float32Array(p*m*f);for(let T=0;T<f;T++){let C=T%3*2/3-1,D=T>2?0:-1,b=[C,D,0,C+2/3,D,0,C+2/3,D+1,0,C,D,0,C+2/3,D+1,0,C,D+1,0];y.set(b,g*m*T),S.set(d,x*m*T);let _=[T,T,T,T,T,T];E.set(_,p*m*T)}let A=new wt;A.setAttribute("position",new Lt(y,g)),A.setAttribute("uv",new Lt(S,x)),A.setAttribute("faceIndex",new Lt(E,p)),n.push(new Ne(A,null)),s>_i&&s--}return{lodMeshes:n,sizeLods:e,sigmas:t}}function Dh(i,e,t){let n=new Rn(i,e,t);return n.texture.mapping=vr,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Es(i,e,t,n,s){i.viewport.set(e,t,n,s),i.scissor.set(e,t,n,s)}function Vp(i,e,t){return new jt({name:"PMREMGGXConvolution",defines:{GGX_SAMPLES:Bp,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:Lo(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float roughness;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359

			// Van der Corput radical inverse
			float radicalInverse_VdC(uint bits) {
				bits = (bits << 16u) | (bits >> 16u);
				bits = ((bits & 0x55555555u) << 1u) | ((bits & 0xAAAAAAAAu) >> 1u);
				bits = ((bits & 0x33333333u) << 2u) | ((bits & 0xCCCCCCCCu) >> 2u);
				bits = ((bits & 0x0F0F0F0Fu) << 4u) | ((bits & 0xF0F0F0F0u) >> 4u);
				bits = ((bits & 0x00FF00FFu) << 8u) | ((bits & 0xFF00FF00u) >> 8u);
				return float(bits) * 2.3283064365386963e-10; // / 0x100000000
			}

			// Hammersley sequence
			vec2 hammersley(uint i, uint N) {
				return vec2(float(i) / float(N), radicalInverse_VdC(i));
			}

			// GGX VNDF importance sampling (Eric Heitz 2018)
			// "Sampling the GGX Distribution of Visible Normals"
			// https://jcgt.org/published/0007/04/01/
			vec3 importanceSampleGGX_VNDF(vec2 Xi, vec3 V, float roughness) {
				float alpha = roughness * roughness;

				// Section 3.2: Transform view direction to hemisphere configuration
				vec3 Vh = normalize(vec3(alpha * V.x, alpha * V.y, V.z));

				// Section 4.1: Orthonormal basis
				float lensq = Vh.x * Vh.x + Vh.y * Vh.y;
				vec3 T1 = lensq > 0.0 ? vec3(-Vh.y, Vh.x, 0.0) / sqrt(lensq) : vec3(1.0, 0.0, 0.0);
				vec3 T2 = cross(Vh, T1);

				// Section 4.2: Parameterization of projected area
				float r = sqrt(Xi.x);
				float phi = 2.0 * PI * Xi.y;
				float t1 = r * cos(phi);
				float t2 = r * sin(phi);
				float s = 0.5 * (1.0 + Vh.z);
				t2 = (1.0 - s) * sqrt(1.0 - t1 * t1) + s * t2;

				// Section 4.3: Reprojection onto hemisphere
				vec3 Nh = t1 * T1 + t2 * T2 + sqrt(max(0.0, 1.0 - t1 * t1 - t2 * t2)) * Vh;

				// Section 3.4: Transform back to ellipsoid configuration
				return normalize(vec3(alpha * Nh.x, alpha * Nh.y, max(0.0, Nh.z)));
			}

			void main() {
				vec3 N = normalize(vOutputDirection);
				vec3 V = N; // Assume view direction equals normal for pre-filtering

				vec3 prefilteredColor = vec3(0.0);
				float totalWeight = 0.0;

				// For very low roughness, just sample the environment directly
				if (roughness < 0.001) {
					gl_FragColor = vec4(bilinearCubeUV(envMap, N, mipInt), 1.0);
					return;
				}

				// Tangent space basis for VNDF sampling
				vec3 up = abs(N.z) < 0.999 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
				vec3 tangent = normalize(cross(up, N));
				vec3 bitangent = cross(N, tangent);

				for(uint i = 0u; i < uint(GGX_SAMPLES); i++) {
					vec2 Xi = hammersley(i, uint(GGX_SAMPLES));

					// For PMREM, V = N, so in tangent space V is always (0, 0, 1)
					vec3 H_tangent = importanceSampleGGX_VNDF(Xi, vec3(0.0, 0.0, 1.0), roughness);

					// Transform H back to world space
					vec3 H = normalize(tangent * H_tangent.x + bitangent * H_tangent.y + N * H_tangent.z);
					vec3 L = normalize(2.0 * dot(V, H) * H - V);

					float NdotL = max(dot(N, L), 0.0);

					if(NdotL > 0.0) {
						// Sample environment at fixed mip level
						// VNDF importance sampling handles the distribution filtering
						vec3 sampleColor = bilinearCubeUV(envMap, L, mipInt);

						// Weight by NdotL for the split-sum approximation
						// VNDF PDF naturally accounts for the visible microfacet distribution
						prefilteredColor += sampleColor * NdotL;
						totalWeight += NdotL;
					}
				}

				if (totalWeight > 0.0) {
					prefilteredColor = prefilteredColor / totalWeight;
				}

				gl_FragColor = vec4(prefilteredColor, 1.0);
			}
		`,blending:Ln,depthTest:!1,depthWrite:!1})}function Gp(i,e,t){let n=new Float32Array(Gi),s=new L(0,1,0);return new jt({name:"SphericalGaussianBlur",defines:{n:Gi,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Lo(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:Ln,depthTest:!1,depthWrite:!1})}function Uh(){return new jt({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Lo(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Ln,depthTest:!1,depthWrite:!1})}function Fh(){return new jt({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Lo(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Ln,depthTest:!1,depthWrite:!1})}function Lo(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function Hp(i){let e=new WeakMap,t=null;function n(o){if(o&&o.isTexture){let c=o.mapping,l=c===Ga||c===Ha,h=c===Ni||c===Oi;if(l||h){let u=e.get(o),d=u!==void 0?u.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==d)return t===null&&(t=new As(i)),u=l?t.fromEquirectangular(o,u):t.fromCubemap(o,u),u.texture.pmremVersion=o.pmremVersion,e.set(o,u),u.texture;if(u!==void 0)return u.texture;{let f=o.image;return l&&f&&f.height>0||h&&f&&s(f)?(t===null&&(t=new As(i)),u=l?t.fromEquirectangular(o):t.fromCubemap(o),u.texture.pmremVersion=o.pmremVersion,e.set(o,u),o.addEventListener("dispose",r),u.texture):null}}}return o}function s(o){let c=0,l=6;for(let h=0;h<l;h++)o[h]!==void 0&&c++;return c===l}function r(o){let c=o.target;c.removeEventListener("dispose",r);let l=e.get(c);l!==void 0&&(e.delete(c),l.dispose())}function a(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:a}}function Wp(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s=i.getExtension(n);return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let s=t(n);return s===null&&xs("WebGLRenderer: "+n+" extension not supported."),s}}}function Xp(i,e,t,n){let s={},r=new WeakMap;function a(u){let d=u.target;d.index!==null&&e.remove(d.index);for(let m in d.attributes)e.remove(d.attributes[m]);d.removeEventListener("dispose",a),delete s[d.id];let f=r.get(d);f&&(e.remove(f),r.delete(d)),n.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,t.memory.geometries--}function o(u,d){return s[d.id]===!0||(d.addEventListener("dispose",a),s[d.id]=!0,t.memory.geometries++),d}function c(u){let d=u.attributes;for(let f in d)e.update(d[f],i.ARRAY_BUFFER)}function l(u){let d=[],f=u.index,m=u.attributes.position,g=0;if(f!==null){let y=f.array;g=f.version;for(let S=0,E=y.length;S<E;S+=3){let A=y[S+0],T=y[S+1],C=y[S+2];d.push(A,T,T,C,C,A)}}else if(m!==void 0){let y=m.array;g=m.version;for(let S=0,E=y.length/3-1;S<E;S+=3){let A=S+0,T=S+1,C=S+2;d.push(A,T,T,C,C,A)}}else return;let x=new(kl(d)?js:Qs)(d,1);x.version=g;let p=r.get(u);p&&e.remove(p),r.set(u,x)}function h(u){let d=r.get(u);if(d){let f=u.index;f!==null&&d.version<f.version&&l(u)}else l(u);return r.get(u)}return{get:o,update:c,getWireframeAttribute:h}}function qp(i,e,t){let n;function s(d){n=d}let r,a;function o(d){r=d.type,a=d.bytesPerElement}function c(d,f){i.drawElements(n,f,r,d*a),t.update(f,n,1)}function l(d,f,m){m!==0&&(i.drawElementsInstanced(n,f,r,d*a,m),t.update(f,n,m))}function h(d,f,m){if(m===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,r,d,0,m);let x=0;for(let p=0;p<m;p++)x+=f[p];t.update(x,n,1)}function u(d,f,m,g){if(m===0)return;let x=e.get("WEBGL_multi_draw");if(x===null)for(let p=0;p<d.length;p++)l(d[p]/a,f[p],g[p]);else{x.multiDrawElementsInstancedWEBGL(n,f,0,r,d,0,g,0,m);let p=0;for(let y=0;y<m;y++)p+=f[y]*g[y];t.update(p,n,1)}}this.setMode=s,this.setIndex=o,this.render=c,this.renderInstances=l,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function Yp(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(t.calls++,a){case i.TRIANGLES:t.triangles+=o*(r/3);break;case i.LINES:t.lines+=o*(r/2);break;case i.LINE_STRIP:t.lines+=o*(r-1);break;case i.LINE_LOOP:t.lines+=o*r;break;case i.POINTS:t.points+=o*r;break;default:tt("WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function $p(i,e,t){let n=new WeakMap,s=new pt;function r(a,o,c){let l=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0,d=n.get(o);if(d===void 0||d.count!==u){let b=function(){C.dispose(),n.delete(o),o.removeEventListener("dispose",b)};d!==void 0&&d.texture.dispose();let f=o.morphAttributes.position!==void 0,m=o.morphAttributes.normal!==void 0,g=o.morphAttributes.color!==void 0,x=o.morphAttributes.position||[],p=o.morphAttributes.normal||[],y=o.morphAttributes.color||[],S=0;f===!0&&(S=1),m===!0&&(S=2),g===!0&&(S=3);let E=o.attributes.position.count*S,A=1;E>e.maxTextureSize&&(A=Math.ceil(E/e.maxTextureSize),E=e.maxTextureSize);let T=new Float32Array(E*A*4*u),C=new Zs(T,E,A,u);C.type=Sn,C.needsUpdate=!0;let D=S*4;for(let _=0;_<u;_++){let R=x[_],F=p[_],z=y[_],G=E*A*4*_;for(let $=0;$<R.count;$++){let X=$*D;f===!0&&(s.fromBufferAttribute(R,$),T[G+X+0]=s.x,T[G+X+1]=s.y,T[G+X+2]=s.z,T[G+X+3]=0),m===!0&&(s.fromBufferAttribute(F,$),T[G+X+4]=s.x,T[G+X+5]=s.y,T[G+X+6]=s.z,T[G+X+7]=0),g===!0&&(s.fromBufferAttribute(z,$),T[G+X+8]=s.x,T[G+X+9]=s.y,T[G+X+10]=s.z,T[G+X+11]=z.itemSize===4?s.w:1)}}d={count:u,texture:C,size:new Fe(E,A)},n.set(o,d),o.addEventListener("dispose",b)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",a.morphTexture,t);else{let f=0;for(let g=0;g<l.length;g++)f+=l[g];let m=o.morphTargetsRelative?1:1-f;c.getUniforms().setValue(i,"morphTargetBaseInfluence",m),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",d.texture,t),c.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}return{update:r}}function Zp(i,e,t,n){let s=new WeakMap;function r(c){let l=n.render.frame,h=c.geometry,u=e.get(c,h);if(s.get(u)!==l&&(e.update(u),s.set(u,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",o)===!1&&c.addEventListener("dispose",o),s.get(c)!==l&&(t.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,i.ARRAY_BUFFER),s.set(c,l))),c.isSkinnedMesh){let d=c.skeleton;s.get(d)!==l&&(d.update(),s.set(d,l))}return u}function a(){s=new WeakMap}function o(c){let l=c.target;l.removeEventListener("dispose",o),t.remove(l.instanceMatrix),l.instanceColor!==null&&t.remove(l.instanceColor)}return{update:r,dispose:a}}var eu=new Zt,Nh=new or(1,1),tu=new Zs,nu=new fa,iu=new tr,Oh=[],Bh=[],zh=new Float32Array(16),kh=new Float32Array(9),Vh=new Float32Array(4);function Cs(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,r=Oh[s];if(r===void 0&&(r=new Float32Array(s),Oh[s]=r),e!==0){n.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,i[a].toArray(r,o)}return r}function Dt(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function Ut(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function Do(i,e){let t=Bh[e];t===void 0&&(t=new Int32Array(e),Bh[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function Jp(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function Kp(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Dt(t,e))return;i.uniform2fv(this.addr,e),Ut(t,e)}}function Qp(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Dt(t,e))return;i.uniform3fv(this.addr,e),Ut(t,e)}}function jp(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Dt(t,e))return;i.uniform4fv(this.addr,e),Ut(t,e)}}function e0(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Dt(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),Ut(t,e)}else{if(Dt(t,n))return;Vh.set(n),i.uniformMatrix2fv(this.addr,!1,Vh),Ut(t,n)}}function t0(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Dt(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),Ut(t,e)}else{if(Dt(t,n))return;kh.set(n),i.uniformMatrix3fv(this.addr,!1,kh),Ut(t,n)}}function n0(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Dt(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),Ut(t,e)}else{if(Dt(t,n))return;zh.set(n),i.uniformMatrix4fv(this.addr,!1,zh),Ut(t,n)}}function i0(i,e){let t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function s0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Dt(t,e))return;i.uniform2iv(this.addr,e),Ut(t,e)}}function r0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Dt(t,e))return;i.uniform3iv(this.addr,e),Ut(t,e)}}function a0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Dt(t,e))return;i.uniform4iv(this.addr,e),Ut(t,e)}}function o0(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function l0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Dt(t,e))return;i.uniform2uiv(this.addr,e),Ut(t,e)}}function c0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Dt(t,e))return;i.uniform3uiv(this.addr,e),Ut(t,e)}}function h0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Dt(t,e))return;i.uniform4uiv(this.addr,e),Ut(t,e)}}function u0(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(Nh.compareFunction=Bl,r=Nh):r=eu,t.setTexture2D(e||r,s)}function d0(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||nu,s)}function f0(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTextureCube(e||iu,s)}function p0(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||tu,s)}function m0(i){switch(i){case 5126:return Jp;case 35664:return Kp;case 35665:return Qp;case 35666:return jp;case 35674:return e0;case 35675:return t0;case 35676:return n0;case 5124:case 35670:return i0;case 35667:case 35671:return s0;case 35668:case 35672:return r0;case 35669:case 35673:return a0;case 5125:return o0;case 36294:return l0;case 36295:return c0;case 36296:return h0;case 35678:case 36198:case 36298:case 36306:case 35682:return u0;case 35679:case 36299:case 36307:return d0;case 35680:case 36300:case 36308:case 36293:return f0;case 36289:case 36303:case 36311:case 36292:return p0}}function x0(i,e){i.uniform1fv(this.addr,e)}function g0(i,e){let t=Cs(e,this.size,2);i.uniform2fv(this.addr,t)}function _0(i,e){let t=Cs(e,this.size,3);i.uniform3fv(this.addr,t)}function v0(i,e){let t=Cs(e,this.size,4);i.uniform4fv(this.addr,t)}function y0(i,e){let t=Cs(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function b0(i,e){let t=Cs(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function M0(i,e){let t=Cs(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function S0(i,e){i.uniform1iv(this.addr,e)}function T0(i,e){i.uniform2iv(this.addr,e)}function E0(i,e){i.uniform3iv(this.addr,e)}function w0(i,e){i.uniform4iv(this.addr,e)}function A0(i,e){i.uniform1uiv(this.addr,e)}function C0(i,e){i.uniform2uiv(this.addr,e)}function R0(i,e){i.uniform3uiv(this.addr,e)}function I0(i,e){i.uniform4uiv(this.addr,e)}function P0(i,e,t){let n=this.cache,s=e.length,r=Do(t,s);Dt(n,r)||(i.uniform1iv(this.addr,r),Ut(n,r));for(let a=0;a!==s;++a)t.setTexture2D(e[a]||eu,r[a])}function L0(i,e,t){let n=this.cache,s=e.length,r=Do(t,s);Dt(n,r)||(i.uniform1iv(this.addr,r),Ut(n,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||nu,r[a])}function D0(i,e,t){let n=this.cache,s=e.length,r=Do(t,s);Dt(n,r)||(i.uniform1iv(this.addr,r),Ut(n,r));for(let a=0;a!==s;++a)t.setTextureCube(e[a]||iu,r[a])}function U0(i,e,t){let n=this.cache,s=e.length,r=Do(t,s);Dt(n,r)||(i.uniform1iv(this.addr,r),Ut(n,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||tu,r[a])}function F0(i){switch(i){case 5126:return x0;case 35664:return g0;case 35665:return _0;case 35666:return v0;case 35674:return y0;case 35675:return b0;case 35676:return M0;case 5124:case 35670:return S0;case 35667:case 35671:return T0;case 35668:case 35672:return E0;case 35669:case 35673:return w0;case 5125:return A0;case 36294:return C0;case 36295:return R0;case 36296:return I0;case 35678:case 36198:case 36298:case 36306:case 35682:return P0;case 35679:case 36299:case 36307:return L0;case 35680:case 36300:case 36308:case 36293:return D0;case 36289:case 36303:case 36311:case 36292:return U0}}var Kl=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=m0(t.type)}},Ql=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=F0(t.type)}},jl=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(e,t[o.id],n)}}},Jl=/(\w+)(\])?(\[|\.)?/g;function Gh(i,e){i.seq.push(e),i.map[e.id]=e}function N0(i,e,t){let n=i.name,s=n.length;for(Jl.lastIndex=0;;){let r=Jl.exec(n),a=Jl.lastIndex,o=r[1],c=r[2]==="]",l=r[3];if(c&&(o=o|0),l===void 0||l==="["&&a+2===s){Gh(t,l===void 0?new Kl(o,i,e):new Ql(o,i,e));break}else{let u=t.map[o];u===void 0&&(u=new jl(o),Gh(t,u)),t=u}}}var ws=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){let r=e.getActiveUniform(t,s),a=e.getUniformLocation(t,r.name);N0(r,a,this)}}setValue(e,t,n,s){let r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,a=t.length;r!==a;++r){let o=t[r],c=n[o.id];c.needsUpdate!==!1&&o.setValue(e,c.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,r=e.length;s!==r;++s){let a=e[s];a.id in t&&n.push(a)}return n}};function Hh(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var O0=37297,B0=0;function z0(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}var Wh=new $e;function k0(i){ot._getMatrix(Wh,ot.workingColorSpace,i);let e=`mat3( ${Wh.elements.map(t=>t.toFixed(4))} )`;switch(ot.getTransfer(i)){case Xs:return[e,"LinearTransferOETF"];case mt:return[e,"sRGBTransferOETF"];default:return He("WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function Xh(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+z0(i.getShaderSource(e),o)}else return r}function V0(i,e){let t=k0(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function G0(i,e){let t;switch(e){case lh:t="Linear";break;case ch:t="Reinhard";break;case hh:t="Cineon";break;case Va:t="ACESFilmic";break;case dh:t="AgX";break;case fh:t="Neutral";break;case uh:t="Custom";break;default:He("WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var Io=new L;function H0(){ot.getLuminanceCoefficients(Io);let i=Io.x.toFixed(4),e=Io.y.toFixed(4),t=Io.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function W0(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(wr).join(`
`)}function X0(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function q0(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(e,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:i.getAttribLocation(e,a),locationSize:o}}return t}function wr(i){return i!==""}function qh(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function Yh(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var Y0=/^[ \t]*#include +<([\w\d./]+)>/gm;function ec(i){return i.replace(Y0,Z0)}var $0=new Map;function Z0(i,e){let t=Ke[e];if(t===void 0){let n=$0.get(e);if(n!==void 0)t=Ke[n],He('WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return ec(t)}var J0=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function $h(i){return i.replace(J0,K0)}function K0(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Zh(i){let e=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function Q0(i){let e="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===Cl?e="SHADOWMAP_TYPE_PCF":i.shadowMapType===La?e="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===Pn&&(e="SHADOWMAP_TYPE_VSM"),e}function j0(i){let e="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case Ni:case Oi:e="ENVMAP_TYPE_CUBE";break;case vr:e="ENVMAP_TYPE_CUBE_UV";break}return e}function em(i){let e="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case Oi:e="ENVMAP_MODE_REFRACTION";break}return e}function tm(i){let e="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case ka:e="ENVMAP_BLENDING_MULTIPLY";break;case ah:e="ENVMAP_BLENDING_MIX";break;case oh:e="ENVMAP_BLENDING_ADD";break}return e}function nm(i){let e=i.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:n,maxMip:t}}function im(i,e,t,n){let s=i.getContext(),r=t.defines,a=t.vertexShader,o=t.fragmentShader,c=Q0(t),l=j0(t),h=em(t),u=tm(t),d=nm(t),f=W0(t),m=X0(r),g=s.createProgram(),x,p,y=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(x=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m].filter(wr).join(`
`),x.length>0&&(x+=`
`),p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m].filter(wr).join(`
`),p.length>0&&(p+=`
`)):(x=[Zh(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(wr).join(`
`),p=[Zh(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==$n?"#define TONE_MAPPING":"",t.toneMapping!==$n?Ke.tonemapping_pars_fragment:"",t.toneMapping!==$n?G0("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Ke.colorspace_pars_fragment,V0("linearToOutputTexel",t.outputColorSpace),H0(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(wr).join(`
`)),a=ec(a),a=qh(a,t),a=Yh(a,t),o=ec(o),o=qh(o,t),o=Yh(o,t),a=$h(a),o=$h(o),t.isRawShaderMaterial!==!0&&(y=`#version 300 es
`,x=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+x,p=["#define varying in",t.glslVersion===zl?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===zl?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);let S=y+x+a,E=y+p+o,A=Hh(s,s.VERTEX_SHADER,S),T=Hh(s,s.FRAGMENT_SHADER,E);s.attachShader(g,A),s.attachShader(g,T),t.index0AttributeName!==void 0?s.bindAttribLocation(g,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(g,0,"position"),s.linkProgram(g);function C(R){if(i.debug.checkShaderErrors){let F=s.getProgramInfoLog(g)||"",z=s.getShaderInfoLog(A)||"",G=s.getShaderInfoLog(T)||"",$=F.trim(),X=z.trim(),re=G.trim(),H=!0,ae=!0;if(s.getProgramParameter(g,s.LINK_STATUS)===!1)if(H=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,g,A,T);else{let oe=Xh(s,A,"vertex"),Oe=Xh(s,T,"fragment");tt("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(g,s.VALIDATE_STATUS)+`

Material Name: `+R.name+`
Material Type: `+R.type+`

Program Info Log: `+$+`
`+oe+`
`+Oe)}else $!==""?He("WebGLProgram: Program Info Log:",$):(X===""||re==="")&&(ae=!1);ae&&(R.diagnostics={runnable:H,programLog:$,vertexShader:{log:X,prefix:x},fragmentShader:{log:re,prefix:p}})}s.deleteShader(A),s.deleteShader(T),D=new ws(s,g),b=q0(s,g)}let D;this.getUniforms=function(){return D===void 0&&C(this),D};let b;this.getAttributes=function(){return b===void 0&&C(this),b};let _=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return _===!1&&(_=s.getProgramParameter(g,O0)),_},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(g),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=B0++,this.cacheKey=e,this.usedTimes=1,this.program=g,this.vertexShader=A,this.fragmentShader=T,this}var sm=0,tc=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,n=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(e);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new nc(e),t.set(e,n)),n}},nc=class{constructor(e){this.id=sm++,this.code=e,this.usedTimes=0}};function rm(i,e,t,n,s,r,a){let o=new Ks,c=new tc,l=new Set,h=[],u=s.logarithmicDepthBuffer,d=s.vertexTextures,f=s.precision,m={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function g(b){return l.add(b),b===0?"uv":`uv${b}`}function x(b,_,R,F,z){let G=F.fog,$=z.geometry,X=b.isMeshStandardMaterial?F.environment:null,re=(b.isMeshStandardMaterial?t:e).get(b.envMap||X),H=re&&re.mapping===vr?re.image.height:null,ae=m[b.type];b.precision!==null&&(f=s.getMaxPrecision(b.precision),f!==b.precision&&He("WebGLProgram.getParameters:",b.precision,"not supported, using",f,"instead."));let oe=$.morphAttributes.position||$.morphAttributes.normal||$.morphAttributes.color,Oe=oe!==void 0?oe.length:0,qe=0;$.morphAttributes.position!==void 0&&(qe=1),$.morphAttributes.normal!==void 0&&(qe=2),$.morphAttributes.color!==void 0&&(qe=3);let st,ut,dt,Y;if(ae){let ht=Dn[ae];st=ht.vertexShader,ut=ht.fragmentShader}else st=b.vertexShader,ut=b.fragmentShader,c.update(b),dt=c.getVertexShaderID(b),Y=c.getFragmentShaderID(b);let K=i.getRenderTarget(),ye=i.state.buffers.depth.getReversed(),We=z.isInstancedMesh===!0,Ee=z.isBatchedMesh===!0,Qe=!!b.map,Ct=!!b.matcap,Je=!!re,vt=!!b.aoMap,I=!!b.lightMap,Ye=!!b.bumpMap,je=!!b.normalMap,ct=!!b.displacementMap,Se=!!b.emissiveMap,Mt=!!b.metalnessMap,Ae=!!b.roughnessMap,Ge=b.anisotropy>0,w=b.clearcoat>0,v=b.dispersion>0,B=b.iridescence>0,q=b.sheen>0,j=b.transmission>0,V=Ge&&!!b.anisotropyMap,Ce=w&&!!b.clearcoatMap,de=w&&!!b.clearcoatNormalMap,Le=w&&!!b.clearcoatRoughnessMap,Te=B&&!!b.iridescenceMap,ee=B&&!!b.iridescenceThicknessMap,le=q&&!!b.sheenColorMap,ze=q&&!!b.sheenRoughnessMap,Be=!!b.specularMap,_e=!!b.specularColorMap,Ve=!!b.specularIntensityMap,P=j&&!!b.transmissionMap,fe=j&&!!b.thicknessMap,he=!!b.gradientMap,ue=!!b.alphaMap,ne=b.alphaTest>0,J=!!b.alphaHash,be=!!b.extensions,Ie=$n;b.toneMapped&&(K===null||K.isXRRenderTarget===!0)&&(Ie=i.toneMapping);let xt={shaderID:ae,shaderType:b.type,shaderName:b.name,vertexShader:st,fragmentShader:ut,defines:b.defines,customVertexShaderID:dt,customFragmentShaderID:Y,isRawShaderMaterial:b.isRawShaderMaterial===!0,glslVersion:b.glslVersion,precision:f,batching:Ee,batchingColor:Ee&&z._colorsTexture!==null,instancing:We,instancingColor:We&&z.instanceColor!==null,instancingMorph:We&&z.morphTexture!==null,supportsVertexTextures:d,outputColorSpace:K===null?i.outputColorSpace:K.isXRRenderTarget===!0?K.texture.colorSpace:Ii,alphaToCoverage:!!b.alphaToCoverage,map:Qe,matcap:Ct,envMap:Je,envMapMode:Je&&re.mapping,envMapCubeUVHeight:H,aoMap:vt,lightMap:I,bumpMap:Ye,normalMap:je,displacementMap:d&&ct,emissiveMap:Se,normalMapObjectSpace:je&&b.normalMapType===gh,normalMapTangentSpace:je&&b.normalMapType===Co,metalnessMap:Mt,roughnessMap:Ae,anisotropy:Ge,anisotropyMap:V,clearcoat:w,clearcoatMap:Ce,clearcoatNormalMap:de,clearcoatRoughnessMap:Le,dispersion:v,iridescence:B,iridescenceMap:Te,iridescenceThicknessMap:ee,sheen:q,sheenColorMap:le,sheenRoughnessMap:ze,specularMap:Be,specularColorMap:_e,specularIntensityMap:Ve,transmission:j,transmissionMap:P,thicknessMap:fe,gradientMap:he,opaque:b.transparent===!1&&b.blending===Ci&&b.alphaToCoverage===!1,alphaMap:ue,alphaTest:ne,alphaHash:J,combine:b.combine,mapUv:Qe&&g(b.map.channel),aoMapUv:vt&&g(b.aoMap.channel),lightMapUv:I&&g(b.lightMap.channel),bumpMapUv:Ye&&g(b.bumpMap.channel),normalMapUv:je&&g(b.normalMap.channel),displacementMapUv:ct&&g(b.displacementMap.channel),emissiveMapUv:Se&&g(b.emissiveMap.channel),metalnessMapUv:Mt&&g(b.metalnessMap.channel),roughnessMapUv:Ae&&g(b.roughnessMap.channel),anisotropyMapUv:V&&g(b.anisotropyMap.channel),clearcoatMapUv:Ce&&g(b.clearcoatMap.channel),clearcoatNormalMapUv:de&&g(b.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Le&&g(b.clearcoatRoughnessMap.channel),iridescenceMapUv:Te&&g(b.iridescenceMap.channel),iridescenceThicknessMapUv:ee&&g(b.iridescenceThicknessMap.channel),sheenColorMapUv:le&&g(b.sheenColorMap.channel),sheenRoughnessMapUv:ze&&g(b.sheenRoughnessMap.channel),specularMapUv:Be&&g(b.specularMap.channel),specularColorMapUv:_e&&g(b.specularColorMap.channel),specularIntensityMapUv:Ve&&g(b.specularIntensityMap.channel),transmissionMapUv:P&&g(b.transmissionMap.channel),thicknessMapUv:fe&&g(b.thicknessMap.channel),alphaMapUv:ue&&g(b.alphaMap.channel),vertexTangents:!!$.attributes.tangent&&(je||Ge),vertexColors:b.vertexColors,vertexAlphas:b.vertexColors===!0&&!!$.attributes.color&&$.attributes.color.itemSize===4,pointsUvs:z.isPoints===!0&&!!$.attributes.uv&&(Qe||ue),fog:!!G,useFog:b.fog===!0,fogExp2:!!G&&G.isFogExp2,flatShading:b.flatShading===!0&&b.wireframe===!1,sizeAttenuation:b.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:ye,skinning:z.isSkinnedMesh===!0,morphTargets:$.morphAttributes.position!==void 0,morphNormals:$.morphAttributes.normal!==void 0,morphColors:$.morphAttributes.color!==void 0,morphTargetsCount:Oe,morphTextureStride:qe,numDirLights:_.directional.length,numPointLights:_.point.length,numSpotLights:_.spot.length,numSpotLightMaps:_.spotLightMap.length,numRectAreaLights:_.rectArea.length,numHemiLights:_.hemi.length,numDirLightShadows:_.directionalShadowMap.length,numPointLightShadows:_.pointShadowMap.length,numSpotLightShadows:_.spotShadowMap.length,numSpotLightShadowsWithMaps:_.numSpotLightShadowsWithMaps,numLightProbes:_.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:b.dithering,shadowMapEnabled:i.shadowMap.enabled&&R.length>0,shadowMapType:i.shadowMap.type,toneMapping:Ie,decodeVideoTexture:Qe&&b.map.isVideoTexture===!0&&ot.getTransfer(b.map.colorSpace)===mt,decodeVideoTextureEmissive:Se&&b.emissiveMap.isVideoTexture===!0&&ot.getTransfer(b.emissiveMap.colorSpace)===mt,premultipliedAlpha:b.premultipliedAlpha,doubleSided:b.side===Wt,flipSided:b.side===kt,useDepthPacking:b.depthPacking>=0,depthPacking:b.depthPacking||0,index0AttributeName:b.index0AttributeName,extensionClipCullDistance:be&&b.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(be&&b.extensions.multiDraw===!0||Ee)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:b.customProgramCacheKey()};return xt.vertexUv1s=l.has(1),xt.vertexUv2s=l.has(2),xt.vertexUv3s=l.has(3),l.clear(),xt}function p(b){let _=[];if(b.shaderID?_.push(b.shaderID):(_.push(b.customVertexShaderID),_.push(b.customFragmentShaderID)),b.defines!==void 0)for(let R in b.defines)_.push(R),_.push(b.defines[R]);return b.isRawShaderMaterial===!1&&(y(_,b),S(_,b),_.push(i.outputColorSpace)),_.push(b.customProgramCacheKey),_.join()}function y(b,_){b.push(_.precision),b.push(_.outputColorSpace),b.push(_.envMapMode),b.push(_.envMapCubeUVHeight),b.push(_.mapUv),b.push(_.alphaMapUv),b.push(_.lightMapUv),b.push(_.aoMapUv),b.push(_.bumpMapUv),b.push(_.normalMapUv),b.push(_.displacementMapUv),b.push(_.emissiveMapUv),b.push(_.metalnessMapUv),b.push(_.roughnessMapUv),b.push(_.anisotropyMapUv),b.push(_.clearcoatMapUv),b.push(_.clearcoatNormalMapUv),b.push(_.clearcoatRoughnessMapUv),b.push(_.iridescenceMapUv),b.push(_.iridescenceThicknessMapUv),b.push(_.sheenColorMapUv),b.push(_.sheenRoughnessMapUv),b.push(_.specularMapUv),b.push(_.specularColorMapUv),b.push(_.specularIntensityMapUv),b.push(_.transmissionMapUv),b.push(_.thicknessMapUv),b.push(_.combine),b.push(_.fogExp2),b.push(_.sizeAttenuation),b.push(_.morphTargetsCount),b.push(_.morphAttributeCount),b.push(_.numDirLights),b.push(_.numPointLights),b.push(_.numSpotLights),b.push(_.numSpotLightMaps),b.push(_.numHemiLights),b.push(_.numRectAreaLights),b.push(_.numDirLightShadows),b.push(_.numPointLightShadows),b.push(_.numSpotLightShadows),b.push(_.numSpotLightShadowsWithMaps),b.push(_.numLightProbes),b.push(_.shadowMapType),b.push(_.toneMapping),b.push(_.numClippingPlanes),b.push(_.numClipIntersection),b.push(_.depthPacking)}function S(b,_){o.disableAll(),_.supportsVertexTextures&&o.enable(0),_.instancing&&o.enable(1),_.instancingColor&&o.enable(2),_.instancingMorph&&o.enable(3),_.matcap&&o.enable(4),_.envMap&&o.enable(5),_.normalMapObjectSpace&&o.enable(6),_.normalMapTangentSpace&&o.enable(7),_.clearcoat&&o.enable(8),_.iridescence&&o.enable(9),_.alphaTest&&o.enable(10),_.vertexColors&&o.enable(11),_.vertexAlphas&&o.enable(12),_.vertexUv1s&&o.enable(13),_.vertexUv2s&&o.enable(14),_.vertexUv3s&&o.enable(15),_.vertexTangents&&o.enable(16),_.anisotropy&&o.enable(17),_.alphaHash&&o.enable(18),_.batching&&o.enable(19),_.dispersion&&o.enable(20),_.batchingColor&&o.enable(21),_.gradientMap&&o.enable(22),b.push(o.mask),o.disableAll(),_.fog&&o.enable(0),_.useFog&&o.enable(1),_.flatShading&&o.enable(2),_.logarithmicDepthBuffer&&o.enable(3),_.reversedDepthBuffer&&o.enable(4),_.skinning&&o.enable(5),_.morphTargets&&o.enable(6),_.morphNormals&&o.enable(7),_.morphColors&&o.enable(8),_.premultipliedAlpha&&o.enable(9),_.shadowMapEnabled&&o.enable(10),_.doubleSided&&o.enable(11),_.flipSided&&o.enable(12),_.useDepthPacking&&o.enable(13),_.dithering&&o.enable(14),_.transmission&&o.enable(15),_.sheen&&o.enable(16),_.opaque&&o.enable(17),_.pointsUvs&&o.enable(18),_.decodeVideoTexture&&o.enable(19),_.decodeVideoTextureEmissive&&o.enable(20),_.alphaToCoverage&&o.enable(21),b.push(o.mask)}function E(b){let _=m[b.type],R;if(_){let F=Dn[_];R=Ch.clone(F.uniforms)}else R=b.uniforms;return R}function A(b,_){let R;for(let F=0,z=h.length;F<z;F++){let G=h[F];if(G.cacheKey===_){R=G,++R.usedTimes;break}}return R===void 0&&(R=new im(i,_,b,r),h.push(R)),R}function T(b){if(--b.usedTimes===0){let _=h.indexOf(b);h[_]=h[h.length-1],h.pop(),b.destroy()}}function C(b){c.remove(b)}function D(){c.dispose()}return{getParameters:x,getProgramCacheKey:p,getUniforms:E,acquireProgram:A,releaseProgram:T,releaseShaderCache:C,programs:h,dispose:D}}function am(){let i=new WeakMap;function e(a){return i.has(a)}function t(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,c){i.get(a)[o]=c}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function om(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.z!==e.z?i.z-e.z:i.id-e.id}function Jh(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function Kh(){let i=[],e=0,t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function a(u,d,f,m,g,x){let p=i[e];return p===void 0?(p={id:u.id,object:u,geometry:d,material:f,groupOrder:m,renderOrder:u.renderOrder,z:g,group:x},i[e]=p):(p.id=u.id,p.object=u,p.geometry=d,p.material=f,p.groupOrder=m,p.renderOrder=u.renderOrder,p.z=g,p.group=x),e++,p}function o(u,d,f,m,g,x){let p=a(u,d,f,m,g,x);f.transmission>0?n.push(p):f.transparent===!0?s.push(p):t.push(p)}function c(u,d,f,m,g,x){let p=a(u,d,f,m,g,x);f.transmission>0?n.unshift(p):f.transparent===!0?s.unshift(p):t.unshift(p)}function l(u,d){t.length>1&&t.sort(u||om),n.length>1&&n.sort(d||Jh),s.length>1&&s.sort(d||Jh)}function h(){for(let u=e,d=i.length;u<d;u++){let f=i[u];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:o,unshift:c,finish:h,sort:l}}function lm(){let i=new WeakMap;function e(n,s){let r=i.get(n),a;return r===void 0?(a=new Kh,i.set(n,[a])):s>=r.length?(a=new Kh,r.push(a)):a=r[s],a}function t(){i=new WeakMap}return{get:e,dispose:t}}function cm(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new L,color:new Ze};break;case"SpotLight":t={position:new L,direction:new L,color:new Ze,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new L,color:new Ze,distance:0,decay:0};break;case"HemisphereLight":t={direction:new L,skyColor:new Ze,groundColor:new Ze};break;case"RectAreaLight":t={color:new Ze,position:new L,halfWidth:new L,halfHeight:new L};break}return i[e.id]=t,t}}}function hm(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Fe};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Fe};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Fe,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var um=0;function dm(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function fm(i){let e=new cm,t=hm(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new L);let s=new L,r=new _t,a=new _t;function o(l){let h=0,u=0,d=0;for(let b=0;b<9;b++)n.probe[b].set(0,0,0);let f=0,m=0,g=0,x=0,p=0,y=0,S=0,E=0,A=0,T=0,C=0;l.sort(dm);for(let b=0,_=l.length;b<_;b++){let R=l[b],F=R.color,z=R.intensity,G=R.distance,$=R.shadow&&R.shadow.map?R.shadow.map.texture:null;if(R.isAmbientLight)h+=F.r*z,u+=F.g*z,d+=F.b*z;else if(R.isLightProbe){for(let X=0;X<9;X++)n.probe[X].addScaledVector(R.sh.coefficients[X],z);C++}else if(R.isDirectionalLight){let X=e.get(R);if(X.color.copy(R.color).multiplyScalar(R.intensity),R.castShadow){let re=R.shadow,H=t.get(R);H.shadowIntensity=re.intensity,H.shadowBias=re.bias,H.shadowNormalBias=re.normalBias,H.shadowRadius=re.radius,H.shadowMapSize=re.mapSize,n.directionalShadow[f]=H,n.directionalShadowMap[f]=$,n.directionalShadowMatrix[f]=R.shadow.matrix,y++}n.directional[f]=X,f++}else if(R.isSpotLight){let X=e.get(R);X.position.setFromMatrixPosition(R.matrixWorld),X.color.copy(F).multiplyScalar(z),X.distance=G,X.coneCos=Math.cos(R.angle),X.penumbraCos=Math.cos(R.angle*(1-R.penumbra)),X.decay=R.decay,n.spot[g]=X;let re=R.shadow;if(R.map&&(n.spotLightMap[A]=R.map,A++,re.updateMatrices(R),R.castShadow&&T++),n.spotLightMatrix[g]=re.matrix,R.castShadow){let H=t.get(R);H.shadowIntensity=re.intensity,H.shadowBias=re.bias,H.shadowNormalBias=re.normalBias,H.shadowRadius=re.radius,H.shadowMapSize=re.mapSize,n.spotShadow[g]=H,n.spotShadowMap[g]=$,E++}g++}else if(R.isRectAreaLight){let X=e.get(R);X.color.copy(F).multiplyScalar(z),X.halfWidth.set(R.width*.5,0,0),X.halfHeight.set(0,R.height*.5,0),n.rectArea[x]=X,x++}else if(R.isPointLight){let X=e.get(R);if(X.color.copy(R.color).multiplyScalar(R.intensity),X.distance=R.distance,X.decay=R.decay,R.castShadow){let re=R.shadow,H=t.get(R);H.shadowIntensity=re.intensity,H.shadowBias=re.bias,H.shadowNormalBias=re.normalBias,H.shadowRadius=re.radius,H.shadowMapSize=re.mapSize,H.shadowCameraNear=re.camera.near,H.shadowCameraFar=re.camera.far,n.pointShadow[m]=H,n.pointShadowMap[m]=$,n.pointShadowMatrix[m]=R.shadow.matrix,S++}n.point[m]=X,m++}else if(R.isHemisphereLight){let X=e.get(R);X.skyColor.copy(R.color).multiplyScalar(z),X.groundColor.copy(R.groundColor).multiplyScalar(z),n.hemi[p]=X,p++}}x>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=pe.LTC_FLOAT_1,n.rectAreaLTC2=pe.LTC_FLOAT_2):(n.rectAreaLTC1=pe.LTC_HALF_1,n.rectAreaLTC2=pe.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=d;let D=n.hash;(D.directionalLength!==f||D.pointLength!==m||D.spotLength!==g||D.rectAreaLength!==x||D.hemiLength!==p||D.numDirectionalShadows!==y||D.numPointShadows!==S||D.numSpotShadows!==E||D.numSpotMaps!==A||D.numLightProbes!==C)&&(n.directional.length=f,n.spot.length=g,n.rectArea.length=x,n.point.length=m,n.hemi.length=p,n.directionalShadow.length=y,n.directionalShadowMap.length=y,n.pointShadow.length=S,n.pointShadowMap.length=S,n.spotShadow.length=E,n.spotShadowMap.length=E,n.directionalShadowMatrix.length=y,n.pointShadowMatrix.length=S,n.spotLightMatrix.length=E+A-T,n.spotLightMap.length=A,n.numSpotLightShadowsWithMaps=T,n.numLightProbes=C,D.directionalLength=f,D.pointLength=m,D.spotLength=g,D.rectAreaLength=x,D.hemiLength=p,D.numDirectionalShadows=y,D.numPointShadows=S,D.numSpotShadows=E,D.numSpotMaps=A,D.numLightProbes=C,n.version=um++)}function c(l,h){let u=0,d=0,f=0,m=0,g=0,x=h.matrixWorldInverse;for(let p=0,y=l.length;p<y;p++){let S=l[p];if(S.isDirectionalLight){let E=n.directional[u];E.direction.setFromMatrixPosition(S.matrixWorld),s.setFromMatrixPosition(S.target.matrixWorld),E.direction.sub(s),E.direction.transformDirection(x),u++}else if(S.isSpotLight){let E=n.spot[f];E.position.setFromMatrixPosition(S.matrixWorld),E.position.applyMatrix4(x),E.direction.setFromMatrixPosition(S.matrixWorld),s.setFromMatrixPosition(S.target.matrixWorld),E.direction.sub(s),E.direction.transformDirection(x),f++}else if(S.isRectAreaLight){let E=n.rectArea[m];E.position.setFromMatrixPosition(S.matrixWorld),E.position.applyMatrix4(x),a.identity(),r.copy(S.matrixWorld),r.premultiply(x),a.extractRotation(r),E.halfWidth.set(S.width*.5,0,0),E.halfHeight.set(0,S.height*.5,0),E.halfWidth.applyMatrix4(a),E.halfHeight.applyMatrix4(a),m++}else if(S.isPointLight){let E=n.point[d];E.position.setFromMatrixPosition(S.matrixWorld),E.position.applyMatrix4(x),d++}else if(S.isHemisphereLight){let E=n.hemi[g];E.direction.setFromMatrixPosition(S.matrixWorld),E.direction.transformDirection(x),g++}}}return{setup:o,setupView:c,state:n}}function Qh(i){let e=new fm(i),t=[],n=[];function s(h){l.camera=h,t.length=0,n.length=0}function r(h){t.push(h)}function a(h){n.push(h)}function o(){e.setup(t)}function c(h){e.setupView(t,h)}let l={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:l,setupLights:o,setupLightsView:c,pushLight:r,pushShadow:a}}function pm(i){let e=new WeakMap;function t(s,r=0){let a=e.get(s),o;return a===void 0?(o=new Qh(i),e.set(s,[o])):r>=a.length?(o=new Qh(i),a.push(o)):o=a[r],o}function n(){e=new WeakMap}return{get:t,dispose:n}}var mm=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,xm=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function gm(i,e,t){let n=new vs,s=new Fe,r=new Fe,a=new pt,o=new va({depthPacking:xh}),c=new ya,l={},h=t.maxTextureSize,u={[Hn]:kt,[kt]:Hn,[Wt]:Wt},d=new jt({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Fe},radius:{value:4}},vertexShader:mm,fragmentShader:xm}),f=d.clone();f.defines.HORIZONTAL_PASS=1;let m=new wt;m.setAttribute("position",new Lt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let g=new Ne(m,d),x=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Cl;let p=this.type;this.render=function(T,C,D){if(x.enabled===!1||x.autoUpdate===!1&&x.needsUpdate===!1||T.length===0)return;let b=i.getRenderTarget(),_=i.getActiveCubeFace(),R=i.getActiveMipmapLevel(),F=i.state;F.setBlending(Ln),F.buffers.depth.getReversed()===!0?F.buffers.color.setClear(0,0,0,0):F.buffers.color.setClear(1,1,1,1),F.buffers.depth.setTest(!0),F.setScissorTest(!1);let z=p!==Pn&&this.type===Pn,G=p===Pn&&this.type!==Pn;for(let $=0,X=T.length;$<X;$++){let re=T[$],H=re.shadow;if(H===void 0){He("WebGLShadowMap:",re,"has no shadow.");continue}if(H.autoUpdate===!1&&H.needsUpdate===!1)continue;s.copy(H.mapSize);let ae=H.getFrameExtents();if(s.multiply(ae),r.copy(H.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/ae.x),s.x=r.x*ae.x,H.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/ae.y),s.y=r.y*ae.y,H.mapSize.y=r.y)),H.map===null||z===!0||G===!0){let Oe=this.type!==Pn?{minFilter:Qt,magFilter:Qt}:{};H.map!==null&&H.map.dispose(),H.map=new Rn(s.x,s.y,Oe),H.map.texture.name=re.name+".shadowMap",H.camera.updateProjectionMatrix()}i.setRenderTarget(H.map),i.clear();let oe=H.getViewportCount();for(let Oe=0;Oe<oe;Oe++){let qe=H.getViewport(Oe);a.set(r.x*qe.x,r.y*qe.y,r.x*qe.z,r.y*qe.w),F.viewport(a),H.updateMatrices(re,Oe),n=H.getFrustum(),E(C,D,H.camera,re,this.type)}H.isPointLightShadow!==!0&&this.type===Pn&&y(H,D),H.needsUpdate=!1}p=this.type,x.needsUpdate=!1,i.setRenderTarget(b,_,R)};function y(T,C){let D=e.update(g);d.defines.VSM_SAMPLES!==T.blurSamples&&(d.defines.VSM_SAMPLES=T.blurSamples,f.defines.VSM_SAMPLES=T.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),T.mapPass===null&&(T.mapPass=new Rn(s.x,s.y)),d.uniforms.shadow_pass.value=T.map.texture,d.uniforms.resolution.value=T.mapSize,d.uniforms.radius.value=T.radius,i.setRenderTarget(T.mapPass),i.clear(),i.renderBufferDirect(C,null,D,d,g,null),f.uniforms.shadow_pass.value=T.mapPass.texture,f.uniforms.resolution.value=T.mapSize,f.uniforms.radius.value=T.radius,i.setRenderTarget(T.map),i.clear(),i.renderBufferDirect(C,null,D,f,g,null)}function S(T,C,D,b){let _=null,R=D.isPointLight===!0?T.customDistanceMaterial:T.customDepthMaterial;if(R!==void 0)_=R;else if(_=D.isPointLight===!0?c:o,i.localClippingEnabled&&C.clipShadows===!0&&Array.isArray(C.clippingPlanes)&&C.clippingPlanes.length!==0||C.displacementMap&&C.displacementScale!==0||C.alphaMap&&C.alphaTest>0||C.map&&C.alphaTest>0||C.alphaToCoverage===!0){let F=_.uuid,z=C.uuid,G=l[F];G===void 0&&(G={},l[F]=G);let $=G[z];$===void 0&&($=_.clone(),G[z]=$,C.addEventListener("dispose",A)),_=$}if(_.visible=C.visible,_.wireframe=C.wireframe,b===Pn?_.side=C.shadowSide!==null?C.shadowSide:C.side:_.side=C.shadowSide!==null?C.shadowSide:u[C.side],_.alphaMap=C.alphaMap,_.alphaTest=C.alphaToCoverage===!0?.5:C.alphaTest,_.map=C.map,_.clipShadows=C.clipShadows,_.clippingPlanes=C.clippingPlanes,_.clipIntersection=C.clipIntersection,_.displacementMap=C.displacementMap,_.displacementScale=C.displacementScale,_.displacementBias=C.displacementBias,_.wireframeLinewidth=C.wireframeLinewidth,_.linewidth=C.linewidth,D.isPointLight===!0&&_.isMeshDistanceMaterial===!0){let F=i.properties.get(_);F.light=D}return _}function E(T,C,D,b,_){if(T.visible===!1)return;if(T.layers.test(C.layers)&&(T.isMesh||T.isLine||T.isPoints)&&(T.castShadow||T.receiveShadow&&_===Pn)&&(!T.frustumCulled||n.intersectsObject(T))){T.modelViewMatrix.multiplyMatrices(D.matrixWorldInverse,T.matrixWorld);let z=e.update(T),G=T.material;if(Array.isArray(G)){let $=z.groups;for(let X=0,re=$.length;X<re;X++){let H=$[X],ae=G[H.materialIndex];if(ae&&ae.visible){let oe=S(T,ae,b,_);T.onBeforeShadow(i,T,C,D,z,oe,H),i.renderBufferDirect(D,null,z,oe,T,H),T.onAfterShadow(i,T,C,D,z,oe,H)}}}else if(G.visible){let $=S(T,G,b,_);T.onBeforeShadow(i,T,C,D,z,$,null),i.renderBufferDirect(D,null,z,$,T,null),T.onAfterShadow(i,T,C,D,z,$,null)}}let F=T.children;for(let z=0,G=F.length;z<G;z++)E(F[z],C,D,b,_)}function A(T){T.target.removeEventListener("dispose",A);for(let D in l){let b=l[D],_=T.target.uuid;_ in b&&(b[_].dispose(),delete b[_])}}}var _m={[Da]:Ua,[Fa]:Ba,[Na]:za,[Ri]:Oa,[Ua]:Da,[Ba]:Fa,[za]:Na,[Oa]:Ri};function vm(i,e){function t(){let P=!1,fe=new pt,he=null,ue=new pt(0,0,0,0);return{setMask:function(ne){he!==ne&&!P&&(i.colorMask(ne,ne,ne,ne),he=ne)},setLocked:function(ne){P=ne},setClear:function(ne,J,be,Ie,xt){xt===!0&&(ne*=Ie,J*=Ie,be*=Ie),fe.set(ne,J,be,Ie),ue.equals(fe)===!1&&(i.clearColor(ne,J,be,Ie),ue.copy(fe))},reset:function(){P=!1,he=null,ue.set(-1,0,0,0)}}}function n(){let P=!1,fe=!1,he=null,ue=null,ne=null;return{setReversed:function(J){if(fe!==J){let be=e.get("EXT_clip_control");J?be.clipControlEXT(be.LOWER_LEFT_EXT,be.ZERO_TO_ONE_EXT):be.clipControlEXT(be.LOWER_LEFT_EXT,be.NEGATIVE_ONE_TO_ONE_EXT),fe=J;let Ie=ne;ne=null,this.setClear(Ie)}},getReversed:function(){return fe},setTest:function(J){J?K(i.DEPTH_TEST):ye(i.DEPTH_TEST)},setMask:function(J){he!==J&&!P&&(i.depthMask(J),he=J)},setFunc:function(J){if(fe&&(J=_m[J]),ue!==J){switch(J){case Da:i.depthFunc(i.NEVER);break;case Ua:i.depthFunc(i.ALWAYS);break;case Fa:i.depthFunc(i.LESS);break;case Ri:i.depthFunc(i.LEQUAL);break;case Na:i.depthFunc(i.EQUAL);break;case Oa:i.depthFunc(i.GEQUAL);break;case Ba:i.depthFunc(i.GREATER);break;case za:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}ue=J}},setLocked:function(J){P=J},setClear:function(J){ne!==J&&(fe&&(J=1-J),i.clearDepth(J),ne=J)},reset:function(){P=!1,he=null,ue=null,ne=null,fe=!1}}}function s(){let P=!1,fe=null,he=null,ue=null,ne=null,J=null,be=null,Ie=null,xt=null;return{setTest:function(ht){P||(ht?K(i.STENCIL_TEST):ye(i.STENCIL_TEST))},setMask:function(ht){fe!==ht&&!P&&(i.stencilMask(ht),fe=ht)},setFunc:function(ht,Kt,qt){(he!==ht||ue!==Kt||ne!==qt)&&(i.stencilFunc(ht,Kt,qt),he=ht,ue=Kt,ne=qt)},setOp:function(ht,Kt,qt){(J!==ht||be!==Kt||Ie!==qt)&&(i.stencilOp(ht,Kt,qt),J=ht,be=Kt,Ie=qt)},setLocked:function(ht){P=ht},setClear:function(ht){xt!==ht&&(i.clearStencil(ht),xt=ht)},reset:function(){P=!1,fe=null,he=null,ue=null,ne=null,J=null,be=null,Ie=null,xt=null}}}let r=new t,a=new n,o=new s,c=new WeakMap,l=new WeakMap,h={},u={},d=new WeakMap,f=[],m=null,g=!1,x=null,p=null,y=null,S=null,E=null,A=null,T=null,C=new Ze(0,0,0),D=0,b=!1,_=null,R=null,F=null,z=null,G=null,$=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),X=!1,re=0,H=i.getParameter(i.VERSION);H.indexOf("WebGL")!==-1?(re=parseFloat(/^WebGL (\d)/.exec(H)[1]),X=re>=1):H.indexOf("OpenGL ES")!==-1&&(re=parseFloat(/^OpenGL ES (\d)/.exec(H)[1]),X=re>=2);let ae=null,oe={},Oe=i.getParameter(i.SCISSOR_BOX),qe=i.getParameter(i.VIEWPORT),st=new pt().fromArray(Oe),ut=new pt().fromArray(qe);function dt(P,fe,he,ue){let ne=new Uint8Array(4),J=i.createTexture();i.bindTexture(P,J),i.texParameteri(P,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(P,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let be=0;be<he;be++)P===i.TEXTURE_3D||P===i.TEXTURE_2D_ARRAY?i.texImage3D(fe,0,i.RGBA,1,1,ue,0,i.RGBA,i.UNSIGNED_BYTE,ne):i.texImage2D(fe+be,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,ne);return J}let Y={};Y[i.TEXTURE_2D]=dt(i.TEXTURE_2D,i.TEXTURE_2D,1),Y[i.TEXTURE_CUBE_MAP]=dt(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Y[i.TEXTURE_2D_ARRAY]=dt(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Y[i.TEXTURE_3D]=dt(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),K(i.DEPTH_TEST),a.setFunc(Ri),Ye(!1),je(Al),K(i.CULL_FACE),vt(Ln);function K(P){h[P]!==!0&&(i.enable(P),h[P]=!0)}function ye(P){h[P]!==!1&&(i.disable(P),h[P]=!1)}function We(P,fe){return u[P]!==fe?(i.bindFramebuffer(P,fe),u[P]=fe,P===i.DRAW_FRAMEBUFFER&&(u[i.FRAMEBUFFER]=fe),P===i.FRAMEBUFFER&&(u[i.DRAW_FRAMEBUFFER]=fe),!0):!1}function Ee(P,fe){let he=f,ue=!1;if(P){he=d.get(fe),he===void 0&&(he=[],d.set(fe,he));let ne=P.textures;if(he.length!==ne.length||he[0]!==i.COLOR_ATTACHMENT0){for(let J=0,be=ne.length;J<be;J++)he[J]=i.COLOR_ATTACHMENT0+J;he.length=ne.length,ue=!0}}else he[0]!==i.BACK&&(he[0]=i.BACK,ue=!0);ue&&i.drawBuffers(he)}function Qe(P){return m!==P?(i.useProgram(P),m=P,!0):!1}let Ct={[ci]:i.FUNC_ADD,[Hc]:i.FUNC_SUBTRACT,[Wc]:i.FUNC_REVERSE_SUBTRACT};Ct[Xc]=i.MIN,Ct[qc]=i.MAX;let Je={[Yc]:i.ZERO,[$c]:i.ONE,[Zc]:i.SRC_COLOR,[ra]:i.SRC_ALPHA,[th]:i.SRC_ALPHA_SATURATE,[jc]:i.DST_COLOR,[Kc]:i.DST_ALPHA,[Jc]:i.ONE_MINUS_SRC_COLOR,[aa]:i.ONE_MINUS_SRC_ALPHA,[eh]:i.ONE_MINUS_DST_COLOR,[Qc]:i.ONE_MINUS_DST_ALPHA,[nh]:i.CONSTANT_COLOR,[ih]:i.ONE_MINUS_CONSTANT_COLOR,[sh]:i.CONSTANT_ALPHA,[rh]:i.ONE_MINUS_CONSTANT_ALPHA};function vt(P,fe,he,ue,ne,J,be,Ie,xt,ht){if(P===Ln){g===!0&&(ye(i.BLEND),g=!1);return}if(g===!1&&(K(i.BLEND),g=!0),P!==Gc){if(P!==x||ht!==b){if((p!==ci||E!==ci)&&(i.blendEquation(i.FUNC_ADD),p=ci,E=ci),ht)switch(P){case Ci:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case bn:i.blendFunc(i.ONE,i.ONE);break;case Rl:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Il:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:tt("WebGLState: Invalid blending: ",P);break}else switch(P){case Ci:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case bn:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case Rl:tt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Il:tt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:tt("WebGLState: Invalid blending: ",P);break}y=null,S=null,A=null,T=null,C.set(0,0,0),D=0,x=P,b=ht}return}ne=ne||fe,J=J||he,be=be||ue,(fe!==p||ne!==E)&&(i.blendEquationSeparate(Ct[fe],Ct[ne]),p=fe,E=ne),(he!==y||ue!==S||J!==A||be!==T)&&(i.blendFuncSeparate(Je[he],Je[ue],Je[J],Je[be]),y=he,S=ue,A=J,T=be),(Ie.equals(C)===!1||xt!==D)&&(i.blendColor(Ie.r,Ie.g,Ie.b,xt),C.copy(Ie),D=xt),x=P,b=!1}function I(P,fe){P.side===Wt?ye(i.CULL_FACE):K(i.CULL_FACE);let he=P.side===kt;fe&&(he=!he),Ye(he),P.blending===Ci&&P.transparent===!1?vt(Ln):vt(P.blending,P.blendEquation,P.blendSrc,P.blendDst,P.blendEquationAlpha,P.blendSrcAlpha,P.blendDstAlpha,P.blendColor,P.blendAlpha,P.premultipliedAlpha),a.setFunc(P.depthFunc),a.setTest(P.depthTest),a.setMask(P.depthWrite),r.setMask(P.colorWrite);let ue=P.stencilWrite;o.setTest(ue),ue&&(o.setMask(P.stencilWriteMask),o.setFunc(P.stencilFunc,P.stencilRef,P.stencilFuncMask),o.setOp(P.stencilFail,P.stencilZFail,P.stencilZPass)),Se(P.polygonOffset,P.polygonOffsetFactor,P.polygonOffsetUnits),P.alphaToCoverage===!0?K(i.SAMPLE_ALPHA_TO_COVERAGE):ye(i.SAMPLE_ALPHA_TO_COVERAGE)}function Ye(P){_!==P&&(P?i.frontFace(i.CW):i.frontFace(i.CCW),_=P)}function je(P){P!==kc?(K(i.CULL_FACE),P!==R&&(P===Al?i.cullFace(i.BACK):P===Vc?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):ye(i.CULL_FACE),R=P}function ct(P){P!==F&&(X&&i.lineWidth(P),F=P)}function Se(P,fe,he){P?(K(i.POLYGON_OFFSET_FILL),(z!==fe||G!==he)&&(i.polygonOffset(fe,he),z=fe,G=he)):ye(i.POLYGON_OFFSET_FILL)}function Mt(P){P?K(i.SCISSOR_TEST):ye(i.SCISSOR_TEST)}function Ae(P){P===void 0&&(P=i.TEXTURE0+$-1),ae!==P&&(i.activeTexture(P),ae=P)}function Ge(P,fe,he){he===void 0&&(ae===null?he=i.TEXTURE0+$-1:he=ae);let ue=oe[he];ue===void 0&&(ue={type:void 0,texture:void 0},oe[he]=ue),(ue.type!==P||ue.texture!==fe)&&(ae!==he&&(i.activeTexture(he),ae=he),i.bindTexture(P,fe||Y[P]),ue.type=P,ue.texture=fe)}function w(){let P=oe[ae];P!==void 0&&P.type!==void 0&&(i.bindTexture(P.type,null),P.type=void 0,P.texture=void 0)}function v(){try{i.compressedTexImage2D(...arguments)}catch(P){P("WebGLState:",P)}}function B(){try{i.compressedTexImage3D(...arguments)}catch(P){P("WebGLState:",P)}}function q(){try{i.texSubImage2D(...arguments)}catch(P){P("WebGLState:",P)}}function j(){try{i.texSubImage3D(...arguments)}catch(P){P("WebGLState:",P)}}function V(){try{i.compressedTexSubImage2D(...arguments)}catch(P){P("WebGLState:",P)}}function Ce(){try{i.compressedTexSubImage3D(...arguments)}catch(P){P("WebGLState:",P)}}function de(){try{i.texStorage2D(...arguments)}catch(P){P("WebGLState:",P)}}function Le(){try{i.texStorage3D(...arguments)}catch(P){P("WebGLState:",P)}}function Te(){try{i.texImage2D(...arguments)}catch(P){P("WebGLState:",P)}}function ee(){try{i.texImage3D(...arguments)}catch(P){P("WebGLState:",P)}}function le(P){st.equals(P)===!1&&(i.scissor(P.x,P.y,P.z,P.w),st.copy(P))}function ze(P){ut.equals(P)===!1&&(i.viewport(P.x,P.y,P.z,P.w),ut.copy(P))}function Be(P,fe){let he=l.get(fe);he===void 0&&(he=new WeakMap,l.set(fe,he));let ue=he.get(P);ue===void 0&&(ue=i.getUniformBlockIndex(fe,P.name),he.set(P,ue))}function _e(P,fe){let ue=l.get(fe).get(P);c.get(fe)!==ue&&(i.uniformBlockBinding(fe,ue,P.__bindingPointIndex),c.set(fe,ue))}function Ve(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),h={},ae=null,oe={},u={},d=new WeakMap,f=[],m=null,g=!1,x=null,p=null,y=null,S=null,E=null,A=null,T=null,C=new Ze(0,0,0),D=0,b=!1,_=null,R=null,F=null,z=null,G=null,st.set(0,0,i.canvas.width,i.canvas.height),ut.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:K,disable:ye,bindFramebuffer:We,drawBuffers:Ee,useProgram:Qe,setBlending:vt,setMaterial:I,setFlipSided:Ye,setCullFace:je,setLineWidth:ct,setPolygonOffset:Se,setScissorTest:Mt,activeTexture:Ae,bindTexture:Ge,unbindTexture:w,compressedTexImage2D:v,compressedTexImage3D:B,texImage2D:Te,texImage3D:ee,updateUBOMapping:Be,uniformBlockBinding:_e,texStorage2D:de,texStorage3D:Le,texSubImage2D:q,texSubImage3D:j,compressedTexSubImage2D:V,compressedTexSubImage3D:Ce,scissor:le,viewport:ze,reset:Ve}}function ym(i,e,t,n,s,r,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator=="undefined"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Fe,h=new WeakMap,u,d=new WeakMap,f=!1;try{f=typeof OffscreenCanvas!="undefined"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(w,v){return f?new OffscreenCanvas(w,v):Ys("canvas")}function g(w,v,B){let q=1,j=Ge(w);if((j.width>B||j.height>B)&&(q=B/Math.max(j.width,j.height)),q<1)if(typeof HTMLImageElement!="undefined"&&w instanceof HTMLImageElement||typeof HTMLCanvasElement!="undefined"&&w instanceof HTMLCanvasElement||typeof ImageBitmap!="undefined"&&w instanceof ImageBitmap||typeof VideoFrame!="undefined"&&w instanceof VideoFrame){let V=Math.floor(q*j.width),Ce=Math.floor(q*j.height);u===void 0&&(u=m(V,Ce));let de=v?m(V,Ce):u;return de.width=V,de.height=Ce,de.getContext("2d").drawImage(w,0,0,V,Ce),He("WebGLRenderer: Texture has been resized from ("+j.width+"x"+j.height+") to ("+V+"x"+Ce+")."),de}else return"data"in w&&He("WebGLRenderer: Image in DataTexture is too big ("+j.width+"x"+j.height+")."),w;return w}function x(w){return w.generateMipmaps}function p(w){i.generateMipmap(w)}function y(w){return w.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:w.isWebGL3DRenderTarget?i.TEXTURE_3D:w.isWebGLArrayRenderTarget||w.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function S(w,v,B,q,j=!1){if(w!==null){if(i[w]!==void 0)return i[w];He("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+w+"'")}let V=v;if(v===i.RED&&(B===i.FLOAT&&(V=i.R32F),B===i.HALF_FLOAT&&(V=i.R16F),B===i.UNSIGNED_BYTE&&(V=i.R8)),v===i.RED_INTEGER&&(B===i.UNSIGNED_BYTE&&(V=i.R8UI),B===i.UNSIGNED_SHORT&&(V=i.R16UI),B===i.UNSIGNED_INT&&(V=i.R32UI),B===i.BYTE&&(V=i.R8I),B===i.SHORT&&(V=i.R16I),B===i.INT&&(V=i.R32I)),v===i.RG&&(B===i.FLOAT&&(V=i.RG32F),B===i.HALF_FLOAT&&(V=i.RG16F),B===i.UNSIGNED_BYTE&&(V=i.RG8)),v===i.RG_INTEGER&&(B===i.UNSIGNED_BYTE&&(V=i.RG8UI),B===i.UNSIGNED_SHORT&&(V=i.RG16UI),B===i.UNSIGNED_INT&&(V=i.RG32UI),B===i.BYTE&&(V=i.RG8I),B===i.SHORT&&(V=i.RG16I),B===i.INT&&(V=i.RG32I)),v===i.RGB_INTEGER&&(B===i.UNSIGNED_BYTE&&(V=i.RGB8UI),B===i.UNSIGNED_SHORT&&(V=i.RGB16UI),B===i.UNSIGNED_INT&&(V=i.RGB32UI),B===i.BYTE&&(V=i.RGB8I),B===i.SHORT&&(V=i.RGB16I),B===i.INT&&(V=i.RGB32I)),v===i.RGBA_INTEGER&&(B===i.UNSIGNED_BYTE&&(V=i.RGBA8UI),B===i.UNSIGNED_SHORT&&(V=i.RGBA16UI),B===i.UNSIGNED_INT&&(V=i.RGBA32UI),B===i.BYTE&&(V=i.RGBA8I),B===i.SHORT&&(V=i.RGBA16I),B===i.INT&&(V=i.RGBA32I)),v===i.RGB&&(B===i.UNSIGNED_INT_5_9_9_9_REV&&(V=i.RGB9_E5),B===i.UNSIGNED_INT_10F_11F_11F_REV&&(V=i.R11F_G11F_B10F)),v===i.RGBA){let Ce=j?Xs:ot.getTransfer(q);B===i.FLOAT&&(V=i.RGBA32F),B===i.HALF_FLOAT&&(V=i.RGBA16F),B===i.UNSIGNED_BYTE&&(V=Ce===mt?i.SRGB8_ALPHA8:i.RGBA8),B===i.UNSIGNED_SHORT_4_4_4_4&&(V=i.RGBA4),B===i.UNSIGNED_SHORT_5_5_5_1&&(V=i.RGB5_A1)}return(V===i.R16F||V===i.R32F||V===i.RG16F||V===i.RG32F||V===i.RGBA16F||V===i.RGBA32F)&&e.get("EXT_color_buffer_float"),V}function E(w,v){let B;return w?v===null||v===gi||v===Ss?B=i.DEPTH24_STENCIL8:v===Sn?B=i.DEPTH32F_STENCIL8:v===Ms&&(B=i.DEPTH24_STENCIL8,He("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):v===null||v===gi||v===Ss?B=i.DEPTH_COMPONENT24:v===Sn?B=i.DEPTH_COMPONENT32F:v===Ms&&(B=i.DEPTH_COMPONENT16),B}function A(w,v){return x(w)===!0||w.isFramebufferTexture&&w.minFilter!==Qt&&w.minFilter!==rn?Math.log2(Math.max(v.width,v.height))+1:w.mipmaps!==void 0&&w.mipmaps.length>0?w.mipmaps.length:w.isCompressedTexture&&Array.isArray(w.image)?v.mipmaps.length:1}function T(w){let v=w.target;v.removeEventListener("dispose",T),D(v),v.isVideoTexture&&h.delete(v)}function C(w){let v=w.target;v.removeEventListener("dispose",C),_(v)}function D(w){let v=n.get(w);if(v.__webglInit===void 0)return;let B=w.source,q=d.get(B);if(q){let j=q[v.__cacheKey];j.usedTimes--,j.usedTimes===0&&b(w),Object.keys(q).length===0&&d.delete(B)}n.remove(w)}function b(w){let v=n.get(w);i.deleteTexture(v.__webglTexture);let B=w.source,q=d.get(B);delete q[v.__cacheKey],a.memory.textures--}function _(w){let v=n.get(w);if(w.depthTexture&&(w.depthTexture.dispose(),n.remove(w.depthTexture)),w.isWebGLCubeRenderTarget)for(let q=0;q<6;q++){if(Array.isArray(v.__webglFramebuffer[q]))for(let j=0;j<v.__webglFramebuffer[q].length;j++)i.deleteFramebuffer(v.__webglFramebuffer[q][j]);else i.deleteFramebuffer(v.__webglFramebuffer[q]);v.__webglDepthbuffer&&i.deleteRenderbuffer(v.__webglDepthbuffer[q])}else{if(Array.isArray(v.__webglFramebuffer))for(let q=0;q<v.__webglFramebuffer.length;q++)i.deleteFramebuffer(v.__webglFramebuffer[q]);else i.deleteFramebuffer(v.__webglFramebuffer);if(v.__webglDepthbuffer&&i.deleteRenderbuffer(v.__webglDepthbuffer),v.__webglMultisampledFramebuffer&&i.deleteFramebuffer(v.__webglMultisampledFramebuffer),v.__webglColorRenderbuffer)for(let q=0;q<v.__webglColorRenderbuffer.length;q++)v.__webglColorRenderbuffer[q]&&i.deleteRenderbuffer(v.__webglColorRenderbuffer[q]);v.__webglDepthRenderbuffer&&i.deleteRenderbuffer(v.__webglDepthRenderbuffer)}let B=w.textures;for(let q=0,j=B.length;q<j;q++){let V=n.get(B[q]);V.__webglTexture&&(i.deleteTexture(V.__webglTexture),a.memory.textures--),n.remove(B[q])}n.remove(w)}let R=0;function F(){R=0}function z(){let w=R;return w>=s.maxTextures&&He("WebGLTextures: Trying to use "+w+" texture units while this GPU supports only "+s.maxTextures),R+=1,w}function G(w){let v=[];return v.push(w.wrapS),v.push(w.wrapT),v.push(w.wrapR||0),v.push(w.magFilter),v.push(w.minFilter),v.push(w.anisotropy),v.push(w.internalFormat),v.push(w.format),v.push(w.type),v.push(w.generateMipmaps),v.push(w.premultiplyAlpha),v.push(w.flipY),v.push(w.unpackAlignment),v.push(w.colorSpace),v.join()}function $(w,v){let B=n.get(w);if(w.isVideoTexture&&Mt(w),w.isRenderTargetTexture===!1&&w.isExternalTexture!==!0&&w.version>0&&B.__version!==w.version){let q=w.image;if(q===null)He("WebGLRenderer: Texture marked for update but no image data found.");else if(q.complete===!1)He("WebGLRenderer: Texture marked for update but image is incomplete");else{Y(B,w,v);return}}else w.isExternalTexture&&(B.__webglTexture=w.sourceTexture?w.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,B.__webglTexture,i.TEXTURE0+v)}function X(w,v){let B=n.get(w);if(w.isRenderTargetTexture===!1&&w.version>0&&B.__version!==w.version){Y(B,w,v);return}else w.isExternalTexture&&(B.__webglTexture=w.sourceTexture?w.sourceTexture:null);t.bindTexture(i.TEXTURE_2D_ARRAY,B.__webglTexture,i.TEXTURE0+v)}function re(w,v){let B=n.get(w);if(w.isRenderTargetTexture===!1&&w.version>0&&B.__version!==w.version){Y(B,w,v);return}t.bindTexture(i.TEXTURE_3D,B.__webglTexture,i.TEXTURE0+v)}function H(w,v){let B=n.get(w);if(w.version>0&&B.__version!==w.version){K(B,w,v);return}t.bindTexture(i.TEXTURE_CUBE_MAP,B.__webglTexture,i.TEXTURE0+v)}let ae={[fs]:i.REPEAT,[Cn]:i.CLAMP_TO_EDGE,[oa]:i.MIRRORED_REPEAT},oe={[Qt]:i.NEAREST,[ph]:i.NEAREST_MIPMAP_NEAREST,[yr]:i.NEAREST_MIPMAP_LINEAR,[rn]:i.LINEAR,[Wa]:i.LINEAR_MIPMAP_NEAREST,[xi]:i.LINEAR_MIPMAP_LINEAR},Oe={[_h]:i.NEVER,[Th]:i.ALWAYS,[vh]:i.LESS,[Bl]:i.LEQUAL,[yh]:i.EQUAL,[Sh]:i.GEQUAL,[bh]:i.GREATER,[Mh]:i.NOTEQUAL};function qe(w,v){if(v.type===Sn&&e.has("OES_texture_float_linear")===!1&&(v.magFilter===rn||v.magFilter===Wa||v.magFilter===yr||v.magFilter===xi||v.minFilter===rn||v.minFilter===Wa||v.minFilter===yr||v.minFilter===xi)&&He("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(w,i.TEXTURE_WRAP_S,ae[v.wrapS]),i.texParameteri(w,i.TEXTURE_WRAP_T,ae[v.wrapT]),(w===i.TEXTURE_3D||w===i.TEXTURE_2D_ARRAY)&&i.texParameteri(w,i.TEXTURE_WRAP_R,ae[v.wrapR]),i.texParameteri(w,i.TEXTURE_MAG_FILTER,oe[v.magFilter]),i.texParameteri(w,i.TEXTURE_MIN_FILTER,oe[v.minFilter]),v.compareFunction&&(i.texParameteri(w,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(w,i.TEXTURE_COMPARE_FUNC,Oe[v.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(v.magFilter===Qt||v.minFilter!==yr&&v.minFilter!==xi||v.type===Sn&&e.has("OES_texture_float_linear")===!1)return;if(v.anisotropy>1||n.get(v).__currentAnisotropy){let B=e.get("EXT_texture_filter_anisotropic");i.texParameterf(w,B.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(v.anisotropy,s.getMaxAnisotropy())),n.get(v).__currentAnisotropy=v.anisotropy}}}function st(w,v){let B=!1;w.__webglInit===void 0&&(w.__webglInit=!0,v.addEventListener("dispose",T));let q=v.source,j=d.get(q);j===void 0&&(j={},d.set(q,j));let V=G(v);if(V!==w.__cacheKey){j[V]===void 0&&(j[V]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,B=!0),j[V].usedTimes++;let Ce=j[w.__cacheKey];Ce!==void 0&&(j[w.__cacheKey].usedTimes--,Ce.usedTimes===0&&b(v)),w.__cacheKey=V,w.__webglTexture=j[V].texture}return B}function ut(w,v,B){return Math.floor(Math.floor(w/B)/v)}function dt(w,v,B,q){let V=w.updateRanges;if(V.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,v.width,v.height,B,q,v.data);else{V.sort((ee,le)=>ee.start-le.start);let Ce=0;for(let ee=1;ee<V.length;ee++){let le=V[Ce],ze=V[ee],Be=le.start+le.count,_e=ut(ze.start,v.width,4),Ve=ut(le.start,v.width,4);ze.start<=Be+1&&_e===Ve&&ut(ze.start+ze.count-1,v.width,4)===_e?le.count=Math.max(le.count,ze.start+ze.count-le.start):(++Ce,V[Ce]=ze)}V.length=Ce+1;let de=i.getParameter(i.UNPACK_ROW_LENGTH),Le=i.getParameter(i.UNPACK_SKIP_PIXELS),Te=i.getParameter(i.UNPACK_SKIP_ROWS);i.pixelStorei(i.UNPACK_ROW_LENGTH,v.width);for(let ee=0,le=V.length;ee<le;ee++){let ze=V[ee],Be=Math.floor(ze.start/4),_e=Math.ceil(ze.count/4),Ve=Be%v.width,P=Math.floor(Be/v.width),fe=_e,he=1;i.pixelStorei(i.UNPACK_SKIP_PIXELS,Ve),i.pixelStorei(i.UNPACK_SKIP_ROWS,P),t.texSubImage2D(i.TEXTURE_2D,0,Ve,P,fe,he,B,q,v.data)}w.clearUpdateRanges(),i.pixelStorei(i.UNPACK_ROW_LENGTH,de),i.pixelStorei(i.UNPACK_SKIP_PIXELS,Le),i.pixelStorei(i.UNPACK_SKIP_ROWS,Te)}}function Y(w,v,B){let q=i.TEXTURE_2D;(v.isDataArrayTexture||v.isCompressedArrayTexture)&&(q=i.TEXTURE_2D_ARRAY),v.isData3DTexture&&(q=i.TEXTURE_3D);let j=st(w,v),V=v.source;t.bindTexture(q,w.__webglTexture,i.TEXTURE0+B);let Ce=n.get(V);if(V.version!==Ce.__version||j===!0){t.activeTexture(i.TEXTURE0+B);let de=ot.getPrimaries(ot.workingColorSpace),Le=v.colorSpace===Zn?null:ot.getPrimaries(v.colorSpace),Te=v.colorSpace===Zn||de===Le?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,v.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,v.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Te);let ee=g(v.image,!1,s.maxTextureSize);ee=Ae(v,ee);let le=r.convert(v.format,v.colorSpace),ze=r.convert(v.type),Be=S(v.internalFormat,le,ze,v.colorSpace,v.isVideoTexture);qe(q,v);let _e,Ve=v.mipmaps,P=v.isVideoTexture!==!0,fe=Ce.__version===void 0||j===!0,he=V.dataReady,ue=A(v,ee);if(v.isDepthTexture)Be=E(v.format===Ts,v.type),fe&&(P?t.texStorage2D(i.TEXTURE_2D,1,Be,ee.width,ee.height):t.texImage2D(i.TEXTURE_2D,0,Be,ee.width,ee.height,0,le,ze,null));else if(v.isDataTexture)if(Ve.length>0){P&&fe&&t.texStorage2D(i.TEXTURE_2D,ue,Be,Ve[0].width,Ve[0].height);for(let ne=0,J=Ve.length;ne<J;ne++)_e=Ve[ne],P?he&&t.texSubImage2D(i.TEXTURE_2D,ne,0,0,_e.width,_e.height,le,ze,_e.data):t.texImage2D(i.TEXTURE_2D,ne,Be,_e.width,_e.height,0,le,ze,_e.data);v.generateMipmaps=!1}else P?(fe&&t.texStorage2D(i.TEXTURE_2D,ue,Be,ee.width,ee.height),he&&dt(v,ee,le,ze)):t.texImage2D(i.TEXTURE_2D,0,Be,ee.width,ee.height,0,le,ze,ee.data);else if(v.isCompressedTexture)if(v.isCompressedArrayTexture){P&&fe&&t.texStorage3D(i.TEXTURE_2D_ARRAY,ue,Be,Ve[0].width,Ve[0].height,ee.depth);for(let ne=0,J=Ve.length;ne<J;ne++)if(_e=Ve[ne],v.format!==dn)if(le!==null)if(P){if(he)if(v.layerUpdates.size>0){let be=Xl(_e.width,_e.height,v.format,v.type);for(let Ie of v.layerUpdates){let xt=_e.data.subarray(Ie*be/_e.data.BYTES_PER_ELEMENT,(Ie+1)*be/_e.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ne,0,0,Ie,_e.width,_e.height,1,le,xt)}v.clearLayerUpdates()}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ne,0,0,0,_e.width,_e.height,ee.depth,le,_e.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,ne,Be,_e.width,_e.height,ee.depth,0,_e.data,0,0);else He("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else P?he&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,ne,0,0,0,_e.width,_e.height,ee.depth,le,ze,_e.data):t.texImage3D(i.TEXTURE_2D_ARRAY,ne,Be,_e.width,_e.height,ee.depth,0,le,ze,_e.data)}else{P&&fe&&t.texStorage2D(i.TEXTURE_2D,ue,Be,Ve[0].width,Ve[0].height);for(let ne=0,J=Ve.length;ne<J;ne++)_e=Ve[ne],v.format!==dn?le!==null?P?he&&t.compressedTexSubImage2D(i.TEXTURE_2D,ne,0,0,_e.width,_e.height,le,_e.data):t.compressedTexImage2D(i.TEXTURE_2D,ne,Be,_e.width,_e.height,0,_e.data):He("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):P?he&&t.texSubImage2D(i.TEXTURE_2D,ne,0,0,_e.width,_e.height,le,ze,_e.data):t.texImage2D(i.TEXTURE_2D,ne,Be,_e.width,_e.height,0,le,ze,_e.data)}else if(v.isDataArrayTexture)if(P){if(fe&&t.texStorage3D(i.TEXTURE_2D_ARRAY,ue,Be,ee.width,ee.height,ee.depth),he)if(v.layerUpdates.size>0){let ne=Xl(ee.width,ee.height,v.format,v.type);for(let J of v.layerUpdates){let be=ee.data.subarray(J*ne/ee.data.BYTES_PER_ELEMENT,(J+1)*ne/ee.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,J,ee.width,ee.height,1,le,ze,be)}v.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,ee.width,ee.height,ee.depth,le,ze,ee.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,Be,ee.width,ee.height,ee.depth,0,le,ze,ee.data);else if(v.isData3DTexture)P?(fe&&t.texStorage3D(i.TEXTURE_3D,ue,Be,ee.width,ee.height,ee.depth),he&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,ee.width,ee.height,ee.depth,le,ze,ee.data)):t.texImage3D(i.TEXTURE_3D,0,Be,ee.width,ee.height,ee.depth,0,le,ze,ee.data);else if(v.isFramebufferTexture){if(fe)if(P)t.texStorage2D(i.TEXTURE_2D,ue,Be,ee.width,ee.height);else{let ne=ee.width,J=ee.height;for(let be=0;be<ue;be++)t.texImage2D(i.TEXTURE_2D,be,Be,ne,J,0,le,ze,null),ne>>=1,J>>=1}}else if(Ve.length>0){if(P&&fe){let ne=Ge(Ve[0]);t.texStorage2D(i.TEXTURE_2D,ue,Be,ne.width,ne.height)}for(let ne=0,J=Ve.length;ne<J;ne++)_e=Ve[ne],P?he&&t.texSubImage2D(i.TEXTURE_2D,ne,0,0,le,ze,_e):t.texImage2D(i.TEXTURE_2D,ne,Be,le,ze,_e);v.generateMipmaps=!1}else if(P){if(fe){let ne=Ge(ee);t.texStorage2D(i.TEXTURE_2D,ue,Be,ne.width,ne.height)}he&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,le,ze,ee)}else t.texImage2D(i.TEXTURE_2D,0,Be,le,ze,ee);x(v)&&p(q),Ce.__version=V.version,v.onUpdate&&v.onUpdate(v)}w.__version=v.version}function K(w,v,B){if(v.image.length!==6)return;let q=st(w,v),j=v.source;t.bindTexture(i.TEXTURE_CUBE_MAP,w.__webglTexture,i.TEXTURE0+B);let V=n.get(j);if(j.version!==V.__version||q===!0){t.activeTexture(i.TEXTURE0+B);let Ce=ot.getPrimaries(ot.workingColorSpace),de=v.colorSpace===Zn?null:ot.getPrimaries(v.colorSpace),Le=v.colorSpace===Zn||Ce===de?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,v.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,v.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Le);let Te=v.isCompressedTexture||v.image[0].isCompressedTexture,ee=v.image[0]&&v.image[0].isDataTexture,le=[];for(let J=0;J<6;J++)!Te&&!ee?le[J]=g(v.image[J],!0,s.maxCubemapSize):le[J]=ee?v.image[J].image:v.image[J],le[J]=Ae(v,le[J]);let ze=le[0],Be=r.convert(v.format,v.colorSpace),_e=r.convert(v.type),Ve=S(v.internalFormat,Be,_e,v.colorSpace),P=v.isVideoTexture!==!0,fe=V.__version===void 0||q===!0,he=j.dataReady,ue=A(v,ze);qe(i.TEXTURE_CUBE_MAP,v);let ne;if(Te){P&&fe&&t.texStorage2D(i.TEXTURE_CUBE_MAP,ue,Ve,ze.width,ze.height);for(let J=0;J<6;J++){ne=le[J].mipmaps;for(let be=0;be<ne.length;be++){let Ie=ne[be];v.format!==dn?Be!==null?P?he&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,be,0,0,Ie.width,Ie.height,Be,Ie.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,be,Ve,Ie.width,Ie.height,0,Ie.data):He("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):P?he&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,be,0,0,Ie.width,Ie.height,Be,_e,Ie.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,be,Ve,Ie.width,Ie.height,0,Be,_e,Ie.data)}}}else{if(ne=v.mipmaps,P&&fe){ne.length>0&&ue++;let J=Ge(le[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,ue,Ve,J.width,J.height)}for(let J=0;J<6;J++)if(ee){P?he&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,0,0,le[J].width,le[J].height,Be,_e,le[J].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,Ve,le[J].width,le[J].height,0,Be,_e,le[J].data);for(let be=0;be<ne.length;be++){let xt=ne[be].image[J].image;P?he&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,be+1,0,0,xt.width,xt.height,Be,_e,xt.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,be+1,Ve,xt.width,xt.height,0,Be,_e,xt.data)}}else{P?he&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,0,0,Be,_e,le[J]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,Ve,Be,_e,le[J]);for(let be=0;be<ne.length;be++){let Ie=ne[be];P?he&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,be+1,0,0,Be,_e,Ie.image[J]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,be+1,Ve,Be,_e,Ie.image[J])}}}x(v)&&p(i.TEXTURE_CUBE_MAP),V.__version=j.version,v.onUpdate&&v.onUpdate(v)}w.__version=v.version}function ye(w,v,B,q,j,V){let Ce=r.convert(B.format,B.colorSpace),de=r.convert(B.type),Le=S(B.internalFormat,Ce,de,B.colorSpace),Te=n.get(v),ee=n.get(B);if(ee.__renderTarget=v,!Te.__hasExternalTextures){let le=Math.max(1,v.width>>V),ze=Math.max(1,v.height>>V);j===i.TEXTURE_3D||j===i.TEXTURE_2D_ARRAY?t.texImage3D(j,V,Le,le,ze,v.depth,0,Ce,de,null):t.texImage2D(j,V,Le,le,ze,0,Ce,de,null)}t.bindFramebuffer(i.FRAMEBUFFER,w),Se(v)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,q,j,ee.__webglTexture,0,ct(v)):(j===i.TEXTURE_2D||j>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&j<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,q,j,ee.__webglTexture,V),t.bindFramebuffer(i.FRAMEBUFFER,null)}function We(w,v,B){if(i.bindRenderbuffer(i.RENDERBUFFER,w),v.depthBuffer){let q=v.depthTexture,j=q&&q.isDepthTexture?q.type:null,V=E(v.stencilBuffer,j),Ce=v.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,de=ct(v);Se(v)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,de,V,v.width,v.height):B?i.renderbufferStorageMultisample(i.RENDERBUFFER,de,V,v.width,v.height):i.renderbufferStorage(i.RENDERBUFFER,V,v.width,v.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,Ce,i.RENDERBUFFER,w)}else{let q=v.textures;for(let j=0;j<q.length;j++){let V=q[j],Ce=r.convert(V.format,V.colorSpace),de=r.convert(V.type),Le=S(V.internalFormat,Ce,de,V.colorSpace),Te=ct(v);B&&Se(v)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,Te,Le,v.width,v.height):Se(v)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Te,Le,v.width,v.height):i.renderbufferStorage(i.RENDERBUFFER,Le,v.width,v.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Ee(w,v){if(v&&v.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(i.FRAMEBUFFER,w),!(v.depthTexture&&v.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let q=n.get(v.depthTexture);q.__renderTarget=v,(!q.__webglTexture||v.depthTexture.image.width!==v.width||v.depthTexture.image.height!==v.height)&&(v.depthTexture.image.width=v.width,v.depthTexture.image.height=v.height,v.depthTexture.needsUpdate=!0),$(v.depthTexture,0);let j=q.__webglTexture,V=ct(v);if(v.depthTexture.format===ps)Se(v)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,j,0,V):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,j,0);else if(v.depthTexture.format===Ts)Se(v)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,j,0,V):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,j,0);else throw new Error("Unknown depthTexture format")}function Qe(w){let v=n.get(w),B=w.isWebGLCubeRenderTarget===!0;if(v.__boundDepthTexture!==w.depthTexture){let q=w.depthTexture;if(v.__depthDisposeCallback&&v.__depthDisposeCallback(),q){let j=()=>{delete v.__boundDepthTexture,delete v.__depthDisposeCallback,q.removeEventListener("dispose",j)};q.addEventListener("dispose",j),v.__depthDisposeCallback=j}v.__boundDepthTexture=q}if(w.depthTexture&&!v.__autoAllocateDepthBuffer){if(B)throw new Error("target.depthTexture not supported in Cube render targets");let q=w.texture.mipmaps;q&&q.length>0?Ee(v.__webglFramebuffer[0],w):Ee(v.__webglFramebuffer,w)}else if(B){v.__webglDepthbuffer=[];for(let q=0;q<6;q++)if(t.bindFramebuffer(i.FRAMEBUFFER,v.__webglFramebuffer[q]),v.__webglDepthbuffer[q]===void 0)v.__webglDepthbuffer[q]=i.createRenderbuffer(),We(v.__webglDepthbuffer[q],w,!1);else{let j=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,V=v.__webglDepthbuffer[q];i.bindRenderbuffer(i.RENDERBUFFER,V),i.framebufferRenderbuffer(i.FRAMEBUFFER,j,i.RENDERBUFFER,V)}}else{let q=w.texture.mipmaps;if(q&&q.length>0?t.bindFramebuffer(i.FRAMEBUFFER,v.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,v.__webglFramebuffer),v.__webglDepthbuffer===void 0)v.__webglDepthbuffer=i.createRenderbuffer(),We(v.__webglDepthbuffer,w,!1);else{let j=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,V=v.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,V),i.framebufferRenderbuffer(i.FRAMEBUFFER,j,i.RENDERBUFFER,V)}}t.bindFramebuffer(i.FRAMEBUFFER,null)}function Ct(w,v,B){let q=n.get(w);v!==void 0&&ye(q.__webglFramebuffer,w,w.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),B!==void 0&&Qe(w)}function Je(w){let v=w.texture,B=n.get(w),q=n.get(v);w.addEventListener("dispose",C);let j=w.textures,V=w.isWebGLCubeRenderTarget===!0,Ce=j.length>1;if(Ce||(q.__webglTexture===void 0&&(q.__webglTexture=i.createTexture()),q.__version=v.version,a.memory.textures++),V){B.__webglFramebuffer=[];for(let de=0;de<6;de++)if(v.mipmaps&&v.mipmaps.length>0){B.__webglFramebuffer[de]=[];for(let Le=0;Le<v.mipmaps.length;Le++)B.__webglFramebuffer[de][Le]=i.createFramebuffer()}else B.__webglFramebuffer[de]=i.createFramebuffer()}else{if(v.mipmaps&&v.mipmaps.length>0){B.__webglFramebuffer=[];for(let de=0;de<v.mipmaps.length;de++)B.__webglFramebuffer[de]=i.createFramebuffer()}else B.__webglFramebuffer=i.createFramebuffer();if(Ce)for(let de=0,Le=j.length;de<Le;de++){let Te=n.get(j[de]);Te.__webglTexture===void 0&&(Te.__webglTexture=i.createTexture(),a.memory.textures++)}if(w.samples>0&&Se(w)===!1){B.__webglMultisampledFramebuffer=i.createFramebuffer(),B.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,B.__webglMultisampledFramebuffer);for(let de=0;de<j.length;de++){let Le=j[de];B.__webglColorRenderbuffer[de]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,B.__webglColorRenderbuffer[de]);let Te=r.convert(Le.format,Le.colorSpace),ee=r.convert(Le.type),le=S(Le.internalFormat,Te,ee,Le.colorSpace,w.isXRRenderTarget===!0),ze=ct(w);i.renderbufferStorageMultisample(i.RENDERBUFFER,ze,le,w.width,w.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+de,i.RENDERBUFFER,B.__webglColorRenderbuffer[de])}i.bindRenderbuffer(i.RENDERBUFFER,null),w.depthBuffer&&(B.__webglDepthRenderbuffer=i.createRenderbuffer(),We(B.__webglDepthRenderbuffer,w,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(V){t.bindTexture(i.TEXTURE_CUBE_MAP,q.__webglTexture),qe(i.TEXTURE_CUBE_MAP,v);for(let de=0;de<6;de++)if(v.mipmaps&&v.mipmaps.length>0)for(let Le=0;Le<v.mipmaps.length;Le++)ye(B.__webglFramebuffer[de][Le],w,v,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+de,Le);else ye(B.__webglFramebuffer[de],w,v,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+de,0);x(v)&&p(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(Ce){for(let de=0,Le=j.length;de<Le;de++){let Te=j[de],ee=n.get(Te),le=i.TEXTURE_2D;(w.isWebGL3DRenderTarget||w.isWebGLArrayRenderTarget)&&(le=w.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(le,ee.__webglTexture),qe(le,Te),ye(B.__webglFramebuffer,w,Te,i.COLOR_ATTACHMENT0+de,le,0),x(Te)&&p(le)}t.unbindTexture()}else{let de=i.TEXTURE_2D;if((w.isWebGL3DRenderTarget||w.isWebGLArrayRenderTarget)&&(de=w.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(de,q.__webglTexture),qe(de,v),v.mipmaps&&v.mipmaps.length>0)for(let Le=0;Le<v.mipmaps.length;Le++)ye(B.__webglFramebuffer[Le],w,v,i.COLOR_ATTACHMENT0,de,Le);else ye(B.__webglFramebuffer,w,v,i.COLOR_ATTACHMENT0,de,0);x(v)&&p(de),t.unbindTexture()}w.depthBuffer&&Qe(w)}function vt(w){let v=w.textures;for(let B=0,q=v.length;B<q;B++){let j=v[B];if(x(j)){let V=y(w),Ce=n.get(j).__webglTexture;t.bindTexture(V,Ce),p(V),t.unbindTexture()}}}let I=[],Ye=[];function je(w){if(w.samples>0){if(Se(w)===!1){let v=w.textures,B=w.width,q=w.height,j=i.COLOR_BUFFER_BIT,V=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Ce=n.get(w),de=v.length>1;if(de)for(let Te=0;Te<v.length;Te++)t.bindFramebuffer(i.FRAMEBUFFER,Ce.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Te,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,Ce.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Te,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,Ce.__webglMultisampledFramebuffer);let Le=w.texture.mipmaps;Le&&Le.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Ce.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Ce.__webglFramebuffer);for(let Te=0;Te<v.length;Te++){if(w.resolveDepthBuffer&&(w.depthBuffer&&(j|=i.DEPTH_BUFFER_BIT),w.stencilBuffer&&w.resolveStencilBuffer&&(j|=i.STENCIL_BUFFER_BIT)),de){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,Ce.__webglColorRenderbuffer[Te]);let ee=n.get(v[Te]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,ee,0)}i.blitFramebuffer(0,0,B,q,0,0,B,q,j,i.NEAREST),c===!0&&(I.length=0,Ye.length=0,I.push(i.COLOR_ATTACHMENT0+Te),w.depthBuffer&&w.resolveDepthBuffer===!1&&(I.push(V),Ye.push(V),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,Ye)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,I))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),de)for(let Te=0;Te<v.length;Te++){t.bindFramebuffer(i.FRAMEBUFFER,Ce.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Te,i.RENDERBUFFER,Ce.__webglColorRenderbuffer[Te]);let ee=n.get(v[Te]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,Ce.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Te,i.TEXTURE_2D,ee,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Ce.__webglMultisampledFramebuffer)}else if(w.depthBuffer&&w.resolveDepthBuffer===!1&&c){let v=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[v])}}}function ct(w){return Math.min(s.maxSamples,w.samples)}function Se(w){let v=n.get(w);return w.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&v.__useRenderToTexture!==!1}function Mt(w){let v=a.render.frame;h.get(w)!==v&&(h.set(w,v),w.update())}function Ae(w,v){let B=w.colorSpace,q=w.format,j=w.type;return w.isCompressedTexture===!0||w.isVideoTexture===!0||B!==Ii&&B!==Zn&&(ot.getTransfer(B)===mt?(q!==dn||j!==Mn)&&He("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):tt("WebGLTextures: Unsupported texture color space:",B)),v}function Ge(w){return typeof HTMLImageElement!="undefined"&&w instanceof HTMLImageElement?(l.width=w.naturalWidth||w.width,l.height=w.naturalHeight||w.height):typeof VideoFrame!="undefined"&&w instanceof VideoFrame?(l.width=w.displayWidth,l.height=w.displayHeight):(l.width=w.width,l.height=w.height),l}this.allocateTextureUnit=z,this.resetTextureUnits=F,this.setTexture2D=$,this.setTexture2DArray=X,this.setTexture3D=re,this.setTextureCube=H,this.rebindTextures=Ct,this.setupRenderTarget=Je,this.updateRenderTargetMipmap=vt,this.updateMultisampleRenderTarget=je,this.setupDepthRenderbuffer=Qe,this.setupFrameBufferTexture=ye,this.useMultisampledRTT=Se}function bm(i,e){function t(n,s=Zn){let r,a=ot.getTransfer(s);if(n===Mn)return i.UNSIGNED_BYTE;if(n===qa)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Ya)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Ul)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Fl)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===Ll)return i.BYTE;if(n===Dl)return i.SHORT;if(n===Ms)return i.UNSIGNED_SHORT;if(n===Xa)return i.INT;if(n===gi)return i.UNSIGNED_INT;if(n===Sn)return i.FLOAT;if(n===Bi)return i.HALF_FLOAT;if(n===Nl)return i.ALPHA;if(n===Ol)return i.RGB;if(n===dn)return i.RGBA;if(n===ps)return i.DEPTH_COMPONENT;if(n===Ts)return i.DEPTH_STENCIL;if(n===$a)return i.RED;if(n===Za)return i.RED_INTEGER;if(n===Ja)return i.RG;if(n===Ka)return i.RG_INTEGER;if(n===Qa)return i.RGBA_INTEGER;if(n===br||n===Mr||n===Sr||n===Tr)if(a===mt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===br)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Mr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Sr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Tr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===br)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Mr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Sr)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Tr)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===ja||n===eo||n===to||n===no)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===ja)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===eo)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===to)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===no)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===io||n===so||n===ro)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===io||n===so)return a===mt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===ro)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===ao||n===oo||n===lo||n===co||n===ho||n===uo||n===fo||n===po||n===mo||n===xo||n===go||n===_o||n===vo||n===yo)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===ao)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===oo)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===lo)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===co)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===ho)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===uo)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===fo)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===po)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===mo)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===xo)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===go)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===_o)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===vo)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===yo)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===bo||n===Mo||n===So)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===bo)return a===mt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Mo)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===So)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===To||n===Eo||n===wo||n===Ao)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===To)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Eo)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===wo)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Ao)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Ss?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var Mm=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Sm=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,ic=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new lr(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new jt({vertexShader:Mm,fragmentShader:Sm,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Ne(new an(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},sc=class extends Wn{constructor(e,t){super();let n=this,s=null,r=1,a=null,o="local-floor",c=1,l=null,h=null,u=null,d=null,f=null,m=null,g=typeof XRWebGLBinding!="undefined",x=new ic,p={},y=t.getContextAttributes(),S=null,E=null,A=[],T=[],C=new Fe,D=null,b=new zt;b.viewport=new pt;let _=new zt;_.viewport=new pt;let R=[b,_],F=new Pa,z=null,G=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Y){let K=A[Y];return K===void 0&&(K=new _s,A[Y]=K),K.getTargetRaySpace()},this.getControllerGrip=function(Y){let K=A[Y];return K===void 0&&(K=new _s,A[Y]=K),K.getGripSpace()},this.getHand=function(Y){let K=A[Y];return K===void 0&&(K=new _s,A[Y]=K),K.getHandSpace()};function $(Y){let K=T.indexOf(Y.inputSource);if(K===-1)return;let ye=A[K];ye!==void 0&&(ye.update(Y.inputSource,Y.frame,l||a),ye.dispatchEvent({type:Y.type,data:Y.inputSource}))}function X(){s.removeEventListener("select",$),s.removeEventListener("selectstart",$),s.removeEventListener("selectend",$),s.removeEventListener("squeeze",$),s.removeEventListener("squeezestart",$),s.removeEventListener("squeezeend",$),s.removeEventListener("end",X),s.removeEventListener("inputsourceschange",re);for(let Y=0;Y<A.length;Y++){let K=T[Y];K!==null&&(T[Y]=null,A[Y].disconnect(K))}z=null,G=null,x.reset();for(let Y in p)delete p[Y];e.setRenderTarget(S),f=null,d=null,u=null,s=null,E=null,dt.stop(),n.isPresenting=!1,e.setPixelRatio(D),e.setSize(C.width,C.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Y){r=Y,n.isPresenting===!0&&He("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Y){o=Y,n.isPresenting===!0&&He("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||a},this.setReferenceSpace=function(Y){l=Y},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u===null&&g&&(u=new XRWebGLBinding(s,t)),u},this.getFrame=function(){return m},this.getSession=function(){return s},this.setSession=async function(Y){if(s=Y,s!==null){if(S=e.getRenderTarget(),s.addEventListener("select",$),s.addEventListener("selectstart",$),s.addEventListener("selectend",$),s.addEventListener("squeeze",$),s.addEventListener("squeezestart",$),s.addEventListener("squeezeend",$),s.addEventListener("end",X),s.addEventListener("inputsourceschange",re),y.xrCompatible!==!0&&await t.makeXRCompatible(),D=e.getPixelRatio(),e.getSize(C),g&&"createProjectionLayer"in XRWebGLBinding.prototype){let ye=null,We=null,Ee=null;y.depth&&(Ee=y.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,ye=y.stencil?Ts:ps,We=y.stencil?Ss:gi);let Qe={colorFormat:t.RGBA8,depthFormat:Ee,scaleFactor:r};u=this.getBinding(),d=u.createProjectionLayer(Qe),s.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),E=new Rn(d.textureWidth,d.textureHeight,{format:dn,type:Mn,depthTexture:new or(d.textureWidth,d.textureHeight,We,void 0,void 0,void 0,void 0,void 0,void 0,ye),stencilBuffer:y.stencil,colorSpace:e.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}else{let ye={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,t,ye),s.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),E=new Rn(f.framebufferWidth,f.framebufferHeight,{format:dn,type:Mn,colorSpace:e.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}E.isXRRenderTarget=!0,this.setFoveation(c),l=null,a=await s.requestReferenceSpace(o),dt.setContext(s),dt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return x.getDepthTexture()};function re(Y){for(let K=0;K<Y.removed.length;K++){let ye=Y.removed[K],We=T.indexOf(ye);We>=0&&(T[We]=null,A[We].disconnect(ye))}for(let K=0;K<Y.added.length;K++){let ye=Y.added[K],We=T.indexOf(ye);if(We===-1){for(let Qe=0;Qe<A.length;Qe++)if(Qe>=T.length){T.push(ye),We=Qe;break}else if(T[Qe]===null){T[Qe]=ye,We=Qe;break}if(We===-1)break}let Ee=A[We];Ee&&Ee.connect(ye)}}let H=new L,ae=new L;function oe(Y,K,ye){H.setFromMatrixPosition(K.matrixWorld),ae.setFromMatrixPosition(ye.matrixWorld);let We=H.distanceTo(ae),Ee=K.projectionMatrix.elements,Qe=ye.projectionMatrix.elements,Ct=Ee[14]/(Ee[10]-1),Je=Ee[14]/(Ee[10]+1),vt=(Ee[9]+1)/Ee[5],I=(Ee[9]-1)/Ee[5],Ye=(Ee[8]-1)/Ee[0],je=(Qe[8]+1)/Qe[0],ct=Ct*Ye,Se=Ct*je,Mt=We/(-Ye+je),Ae=Mt*-Ye;if(K.matrixWorld.decompose(Y.position,Y.quaternion,Y.scale),Y.translateX(Ae),Y.translateZ(Mt),Y.matrixWorld.compose(Y.position,Y.quaternion,Y.scale),Y.matrixWorldInverse.copy(Y.matrixWorld).invert(),Ee[10]===-1)Y.projectionMatrix.copy(K.projectionMatrix),Y.projectionMatrixInverse.copy(K.projectionMatrixInverse);else{let Ge=Ct+Mt,w=Je+Mt,v=ct-Ae,B=Se+(We-Ae),q=vt*Je/w*Ge,j=I*Je/w*Ge;Y.projectionMatrix.makePerspective(v,B,q,j,Ge,w),Y.projectionMatrixInverse.copy(Y.projectionMatrix).invert()}}function Oe(Y,K){K===null?Y.matrixWorld.copy(Y.matrix):Y.matrixWorld.multiplyMatrices(K.matrixWorld,Y.matrix),Y.matrixWorldInverse.copy(Y.matrixWorld).invert()}this.updateCamera=function(Y){if(s===null)return;let K=Y.near,ye=Y.far;x.texture!==null&&(x.depthNear>0&&(K=x.depthNear),x.depthFar>0&&(ye=x.depthFar)),F.near=_.near=b.near=K,F.far=_.far=b.far=ye,(z!==F.near||G!==F.far)&&(s.updateRenderState({depthNear:F.near,depthFar:F.far}),z=F.near,G=F.far),F.layers.mask=Y.layers.mask|6,b.layers.mask=F.layers.mask&3,_.layers.mask=F.layers.mask&5;let We=Y.parent,Ee=F.cameras;Oe(F,We);for(let Qe=0;Qe<Ee.length;Qe++)Oe(Ee[Qe],We);Ee.length===2?oe(F,b,_):F.projectionMatrix.copy(b.projectionMatrix),qe(Y,F,We)};function qe(Y,K,ye){ye===null?Y.matrix.copy(K.matrixWorld):(Y.matrix.copy(ye.matrixWorld),Y.matrix.invert(),Y.matrix.multiply(K.matrixWorld)),Y.matrix.decompose(Y.position,Y.quaternion,Y.scale),Y.updateMatrixWorld(!0),Y.projectionMatrix.copy(K.projectionMatrix),Y.projectionMatrixInverse.copy(K.projectionMatrixInverse),Y.isPerspectiveCamera&&(Y.fov=ha*2*Math.atan(1/Y.projectionMatrix.elements[5]),Y.zoom=1)}this.getCamera=function(){return F},this.getFoveation=function(){if(!(d===null&&f===null))return c},this.setFoveation=function(Y){c=Y,d!==null&&(d.fixedFoveation=Y),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=Y)},this.hasDepthSensing=function(){return x.texture!==null},this.getDepthSensingMesh=function(){return x.getMesh(F)},this.getCameraTexture=function(Y){return p[Y]};let st=null;function ut(Y,K){if(h=K.getViewerPose(l||a),m=K,h!==null){let ye=h.views;f!==null&&(e.setRenderTargetFramebuffer(E,f.framebuffer),e.setRenderTarget(E));let We=!1;ye.length!==F.cameras.length&&(F.cameras.length=0,We=!0);for(let Je=0;Je<ye.length;Je++){let vt=ye[Je],I=null;if(f!==null)I=f.getViewport(vt);else{let je=u.getViewSubImage(d,vt);I=je.viewport,Je===0&&(e.setRenderTargetTextures(E,je.colorTexture,je.depthStencilTexture),e.setRenderTarget(E))}let Ye=R[Je];Ye===void 0&&(Ye=new zt,Ye.layers.enable(Je),Ye.viewport=new pt,R[Je]=Ye),Ye.matrix.fromArray(vt.transform.matrix),Ye.matrix.decompose(Ye.position,Ye.quaternion,Ye.scale),Ye.projectionMatrix.fromArray(vt.projectionMatrix),Ye.projectionMatrixInverse.copy(Ye.projectionMatrix).invert(),Ye.viewport.set(I.x,I.y,I.width,I.height),Je===0&&(F.matrix.copy(Ye.matrix),F.matrix.decompose(F.position,F.quaternion,F.scale)),We===!0&&F.cameras.push(Ye)}let Ee=s.enabledFeatures;if(Ee&&Ee.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&g){u=n.getBinding();let Je=u.getDepthInformation(ye[0]);Je&&Je.isValid&&Je.texture&&x.init(Je,s.renderState)}if(Ee&&Ee.includes("camera-access")&&g){e.state.unbindTexture(),u=n.getBinding();for(let Je=0;Je<ye.length;Je++){let vt=ye[Je].camera;if(vt){let I=p[vt];I||(I=new lr,p[vt]=I);let Ye=u.getCameraImage(vt);I.sourceTexture=Ye}}}}for(let ye=0;ye<A.length;ye++){let We=T[ye],Ee=A[ye];We!==null&&Ee!==void 0&&Ee.update(We,K,l||a)}st&&st(Y,K),K.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:K}),m=null}let dt=new jh;dt.setAnimationLoop(ut),this.setAnimationLoop=function(Y){st=Y},this.dispose=function(){}}},Vi=new un,Tm=new _t;function Em(i,e){function t(x,p){x.matrixAutoUpdate===!0&&x.updateMatrix(),p.value.copy(x.matrix)}function n(x,p){p.color.getRGB(x.fogColor.value,Vl(i)),p.isFog?(x.fogNear.value=p.near,x.fogFar.value=p.far):p.isFogExp2&&(x.fogDensity.value=p.density)}function s(x,p,y,S,E){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(x,p):p.isMeshToonMaterial?(r(x,p),u(x,p)):p.isMeshPhongMaterial?(r(x,p),h(x,p)):p.isMeshStandardMaterial?(r(x,p),d(x,p),p.isMeshPhysicalMaterial&&f(x,p,E)):p.isMeshMatcapMaterial?(r(x,p),m(x,p)):p.isMeshDepthMaterial?r(x,p):p.isMeshDistanceMaterial?(r(x,p),g(x,p)):p.isMeshNormalMaterial?r(x,p):p.isLineBasicMaterial?(a(x,p),p.isLineDashedMaterial&&o(x,p)):p.isPointsMaterial?c(x,p,y,S):p.isSpriteMaterial?l(x,p):p.isShadowMaterial?(x.color.value.copy(p.color),x.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(x,p){x.opacity.value=p.opacity,p.color&&x.diffuse.value.copy(p.color),p.emissive&&x.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(x.map.value=p.map,t(p.map,x.mapTransform)),p.alphaMap&&(x.alphaMap.value=p.alphaMap,t(p.alphaMap,x.alphaMapTransform)),p.bumpMap&&(x.bumpMap.value=p.bumpMap,t(p.bumpMap,x.bumpMapTransform),x.bumpScale.value=p.bumpScale,p.side===kt&&(x.bumpScale.value*=-1)),p.normalMap&&(x.normalMap.value=p.normalMap,t(p.normalMap,x.normalMapTransform),x.normalScale.value.copy(p.normalScale),p.side===kt&&x.normalScale.value.negate()),p.displacementMap&&(x.displacementMap.value=p.displacementMap,t(p.displacementMap,x.displacementMapTransform),x.displacementScale.value=p.displacementScale,x.displacementBias.value=p.displacementBias),p.emissiveMap&&(x.emissiveMap.value=p.emissiveMap,t(p.emissiveMap,x.emissiveMapTransform)),p.specularMap&&(x.specularMap.value=p.specularMap,t(p.specularMap,x.specularMapTransform)),p.alphaTest>0&&(x.alphaTest.value=p.alphaTest);let y=e.get(p),S=y.envMap,E=y.envMapRotation;S&&(x.envMap.value=S,Vi.copy(E),Vi.x*=-1,Vi.y*=-1,Vi.z*=-1,S.isCubeTexture&&S.isRenderTargetTexture===!1&&(Vi.y*=-1,Vi.z*=-1),x.envMapRotation.value.setFromMatrix4(Tm.makeRotationFromEuler(Vi)),x.flipEnvMap.value=S.isCubeTexture&&S.isRenderTargetTexture===!1?-1:1,x.reflectivity.value=p.reflectivity,x.ior.value=p.ior,x.refractionRatio.value=p.refractionRatio),p.lightMap&&(x.lightMap.value=p.lightMap,x.lightMapIntensity.value=p.lightMapIntensity,t(p.lightMap,x.lightMapTransform)),p.aoMap&&(x.aoMap.value=p.aoMap,x.aoMapIntensity.value=p.aoMapIntensity,t(p.aoMap,x.aoMapTransform))}function a(x,p){x.diffuse.value.copy(p.color),x.opacity.value=p.opacity,p.map&&(x.map.value=p.map,t(p.map,x.mapTransform))}function o(x,p){x.dashSize.value=p.dashSize,x.totalSize.value=p.dashSize+p.gapSize,x.scale.value=p.scale}function c(x,p,y,S){x.diffuse.value.copy(p.color),x.opacity.value=p.opacity,x.size.value=p.size*y,x.scale.value=S*.5,p.map&&(x.map.value=p.map,t(p.map,x.uvTransform)),p.alphaMap&&(x.alphaMap.value=p.alphaMap,t(p.alphaMap,x.alphaMapTransform)),p.alphaTest>0&&(x.alphaTest.value=p.alphaTest)}function l(x,p){x.diffuse.value.copy(p.color),x.opacity.value=p.opacity,x.rotation.value=p.rotation,p.map&&(x.map.value=p.map,t(p.map,x.mapTransform)),p.alphaMap&&(x.alphaMap.value=p.alphaMap,t(p.alphaMap,x.alphaMapTransform)),p.alphaTest>0&&(x.alphaTest.value=p.alphaTest)}function h(x,p){x.specular.value.copy(p.specular),x.shininess.value=Math.max(p.shininess,1e-4)}function u(x,p){p.gradientMap&&(x.gradientMap.value=p.gradientMap)}function d(x,p){x.metalness.value=p.metalness,p.metalnessMap&&(x.metalnessMap.value=p.metalnessMap,t(p.metalnessMap,x.metalnessMapTransform)),x.roughness.value=p.roughness,p.roughnessMap&&(x.roughnessMap.value=p.roughnessMap,t(p.roughnessMap,x.roughnessMapTransform)),p.envMap&&(x.envMapIntensity.value=p.envMapIntensity)}function f(x,p,y){x.ior.value=p.ior,p.sheen>0&&(x.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),x.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(x.sheenColorMap.value=p.sheenColorMap,t(p.sheenColorMap,x.sheenColorMapTransform)),p.sheenRoughnessMap&&(x.sheenRoughnessMap.value=p.sheenRoughnessMap,t(p.sheenRoughnessMap,x.sheenRoughnessMapTransform))),p.clearcoat>0&&(x.clearcoat.value=p.clearcoat,x.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(x.clearcoatMap.value=p.clearcoatMap,t(p.clearcoatMap,x.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(x.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,t(p.clearcoatRoughnessMap,x.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(x.clearcoatNormalMap.value=p.clearcoatNormalMap,t(p.clearcoatNormalMap,x.clearcoatNormalMapTransform),x.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===kt&&x.clearcoatNormalScale.value.negate())),p.dispersion>0&&(x.dispersion.value=p.dispersion),p.iridescence>0&&(x.iridescence.value=p.iridescence,x.iridescenceIOR.value=p.iridescenceIOR,x.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],x.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(x.iridescenceMap.value=p.iridescenceMap,t(p.iridescenceMap,x.iridescenceMapTransform)),p.iridescenceThicknessMap&&(x.iridescenceThicknessMap.value=p.iridescenceThicknessMap,t(p.iridescenceThicknessMap,x.iridescenceThicknessMapTransform))),p.transmission>0&&(x.transmission.value=p.transmission,x.transmissionSamplerMap.value=y.texture,x.transmissionSamplerSize.value.set(y.width,y.height),p.transmissionMap&&(x.transmissionMap.value=p.transmissionMap,t(p.transmissionMap,x.transmissionMapTransform)),x.thickness.value=p.thickness,p.thicknessMap&&(x.thicknessMap.value=p.thicknessMap,t(p.thicknessMap,x.thicknessMapTransform)),x.attenuationDistance.value=p.attenuationDistance,x.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(x.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(x.anisotropyMap.value=p.anisotropyMap,t(p.anisotropyMap,x.anisotropyMapTransform))),x.specularIntensity.value=p.specularIntensity,x.specularColor.value.copy(p.specularColor),p.specularColorMap&&(x.specularColorMap.value=p.specularColorMap,t(p.specularColorMap,x.specularColorMapTransform)),p.specularIntensityMap&&(x.specularIntensityMap.value=p.specularIntensityMap,t(p.specularIntensityMap,x.specularIntensityMapTransform))}function m(x,p){p.matcap&&(x.matcap.value=p.matcap)}function g(x,p){let y=e.get(p).light;x.referencePosition.value.setFromMatrixPosition(y.matrixWorld),x.nearDistance.value=y.shadow.camera.near,x.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function wm(i,e,t,n){let s={},r={},a=[],o=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function c(y,S){let E=S.program;n.uniformBlockBinding(y,E)}function l(y,S){let E=s[y.id];E===void 0&&(m(y),E=h(y),s[y.id]=E,y.addEventListener("dispose",x));let A=S.program;n.updateUBOMapping(y,A);let T=e.render.frame;r[y.id]!==T&&(d(y),r[y.id]=T)}function h(y){let S=u();y.__bindingPointIndex=S;let E=i.createBuffer(),A=y.__size,T=y.usage;return i.bindBuffer(i.UNIFORM_BUFFER,E),i.bufferData(i.UNIFORM_BUFFER,A,T),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,S,E),E}function u(){for(let y=0;y<o;y++)if(a.indexOf(y)===-1)return a.push(y),y;return tt("WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(y){let S=s[y.id],E=y.uniforms,A=y.__cache;i.bindBuffer(i.UNIFORM_BUFFER,S);for(let T=0,C=E.length;T<C;T++){let D=Array.isArray(E[T])?E[T]:[E[T]];for(let b=0,_=D.length;b<_;b++){let R=D[b];if(f(R,T,b,A)===!0){let F=R.__offset,z=Array.isArray(R.value)?R.value:[R.value],G=0;for(let $=0;$<z.length;$++){let X=z[$],re=g(X);typeof X=="number"||typeof X=="boolean"?(R.__data[0]=X,i.bufferSubData(i.UNIFORM_BUFFER,F+G,R.__data)):X.isMatrix3?(R.__data[0]=X.elements[0],R.__data[1]=X.elements[1],R.__data[2]=X.elements[2],R.__data[3]=0,R.__data[4]=X.elements[3],R.__data[5]=X.elements[4],R.__data[6]=X.elements[5],R.__data[7]=0,R.__data[8]=X.elements[6],R.__data[9]=X.elements[7],R.__data[10]=X.elements[8],R.__data[11]=0):(X.toArray(R.__data,G),G+=re.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,F,R.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function f(y,S,E,A){let T=y.value,C=S+"_"+E;if(A[C]===void 0)return typeof T=="number"||typeof T=="boolean"?A[C]=T:A[C]=T.clone(),!0;{let D=A[C];if(typeof T=="number"||typeof T=="boolean"){if(D!==T)return A[C]=T,!0}else if(D.equals(T)===!1)return D.copy(T),!0}return!1}function m(y){let S=y.uniforms,E=0,A=16;for(let C=0,D=S.length;C<D;C++){let b=Array.isArray(S[C])?S[C]:[S[C]];for(let _=0,R=b.length;_<R;_++){let F=b[_],z=Array.isArray(F.value)?F.value:[F.value];for(let G=0,$=z.length;G<$;G++){let X=z[G],re=g(X),H=E%A,ae=H%re.boundary,oe=H+ae;E+=ae,oe!==0&&A-oe<re.storage&&(E+=A-oe),F.__data=new Float32Array(re.storage/Float32Array.BYTES_PER_ELEMENT),F.__offset=E,E+=re.storage}}}let T=E%A;return T>0&&(E+=A-T),y.__size=E,y.__cache={},this}function g(y){let S={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(S.boundary=4,S.storage=4):y.isVector2?(S.boundary=8,S.storage=8):y.isVector3||y.isColor?(S.boundary=16,S.storage=12):y.isVector4?(S.boundary=16,S.storage=16):y.isMatrix3?(S.boundary=48,S.storage=48):y.isMatrix4?(S.boundary=64,S.storage=64):y.isTexture?He("WebGLRenderer: Texture samplers can not be part of an uniforms group."):He("WebGLRenderer: Unsupported uniform value type.",y),S}function x(y){let S=y.target;S.removeEventListener("dispose",x);let E=a.indexOf(S.__bindingPointIndex);a.splice(E,1),i.deleteBuffer(s[S.id]),delete s[S.id],delete r[S.id]}function p(){for(let y in s)i.deleteBuffer(s[y]);a=[],s={},r={}}return{bind:c,update:l,dispose:p}}var Am=new Uint16Array([11481,15204,11534,15171,11808,15015,12385,14843,12894,14716,13396,14600,13693,14483,13976,14366,14237,14171,14405,13961,14511,13770,14605,13598,14687,13444,14760,13305,14822,13066,14876,12857,14923,12675,14963,12517,14997,12379,15025,12230,15049,12023,15070,11843,15086,11687,15100,11551,15111,11433,15120,11330,15127,11217,15132,11060,15135,10922,15138,10801,15139,10695,15139,10600,13012,14923,13020,14917,13064,14886,13176,14800,13349,14666,13513,14526,13724,14398,13960,14230,14200,14020,14383,13827,14488,13651,14583,13491,14667,13348,14740,13132,14803,12908,14856,12713,14901,12542,14938,12394,14968,12241,14992,12017,15010,11822,15024,11654,15034,11507,15041,11380,15044,11269,15044,11081,15042,10913,15037,10764,15031,10635,15023,10520,15014,10419,15003,10330,13657,14676,13658,14673,13670,14660,13698,14622,13750,14547,13834,14442,13956,14317,14112,14093,14291,13889,14407,13704,14499,13538,14586,13389,14664,13201,14733,12966,14792,12758,14842,12577,14882,12418,14915,12272,14940,12033,14959,11826,14972,11646,14980,11490,14983,11355,14983,11212,14979,11008,14971,10830,14961,10675,14950,10540,14936,10420,14923,10315,14909,10204,14894,10041,14089,14460,14090,14459,14096,14452,14112,14431,14141,14388,14186,14305,14252,14130,14341,13941,14399,13756,14467,13585,14539,13430,14610,13272,14677,13026,14737,12808,14790,12617,14833,12449,14869,12303,14896,12065,14916,11845,14929,11655,14937,11490,14939,11347,14936,11184,14930,10970,14921,10783,14912,10621,14900,10480,14885,10356,14867,10247,14848,10062,14827,9894,14805,9745,14400,14208,14400,14206,14402,14198,14406,14174,14415,14122,14427,14035,14444,13913,14469,13767,14504,13613,14548,13463,14598,13324,14651,13082,14704,12858,14752,12658,14795,12483,14831,12330,14860,12106,14881,11875,14895,11675,14903,11501,14905,11351,14903,11178,14900,10953,14892,10757,14880,10589,14865,10442,14847,10313,14827,10162,14805,9965,14782,9792,14757,9642,14731,9507,14562,13883,14562,13883,14563,13877,14566,13862,14570,13830,14576,13773,14584,13689,14595,13582,14613,13461,14637,13336,14668,13120,14704,12897,14741,12695,14776,12516,14808,12358,14835,12150,14856,11910,14870,11701,14878,11519,14882,11361,14884,11187,14880,10951,14871,10748,14858,10572,14842,10418,14823,10286,14801,10099,14777,9897,14751,9722,14725,9567,14696,9430,14666,9309,14702,13604,14702,13604,14702,13600,14703,13591,14705,13570,14707,13533,14709,13477,14712,13400,14718,13305,14727,13106,14743,12907,14762,12716,14784,12539,14807,12380,14827,12190,14844,11943,14855,11727,14863,11539,14870,11376,14871,11204,14868,10960,14858,10748,14845,10565,14829,10406,14809,10269,14786,10058,14761,9852,14734,9671,14705,9512,14674,9374,14641,9253,14608,9076,14821,13366,14821,13365,14821,13364,14821,13358,14821,13344,14821,13320,14819,13252,14817,13145,14815,13011,14814,12858,14817,12698,14823,12539,14832,12389,14841,12214,14850,11968,14856,11750,14861,11558,14866,11390,14867,11226,14862,10972,14853,10754,14840,10565,14823,10401,14803,10259,14780,10032,14754,9820,14725,9635,14694,9473,14661,9333,14627,9203,14593,8988,14557,8798,14923,13014,14922,13014,14922,13012,14922,13004,14920,12987,14919,12957,14915,12907,14909,12834,14902,12738,14894,12623,14888,12498,14883,12370,14880,12203,14878,11970,14875,11759,14873,11569,14874,11401,14872,11243,14865,10986,14855,10762,14842,10568,14825,10401,14804,10255,14781,10017,14754,9799,14725,9611,14692,9445,14658,9301,14623,9139,14587,8920,14548,8729,14509,8562,15008,12672,15008,12672,15008,12671,15007,12667,15005,12656,15001,12637,14997,12605,14989,12556,14978,12490,14966,12407,14953,12313,14940,12136,14927,11934,14914,11742,14903,11563,14896,11401,14889,11247,14879,10992,14866,10767,14851,10570,14833,10400,14812,10252,14789,10007,14761,9784,14731,9592,14698,9424,14663,9279,14627,9088,14588,8868,14548,8676,14508,8508,14467,8360,15080,12386,15080,12386,15079,12385,15078,12383,15076,12378,15072,12367,15066,12347,15057,12315,15045,12253,15030,12138,15012,11998,14993,11845,14972,11685,14951,11530,14935,11383,14920,11228,14904,10981,14887,10762,14870,10567,14850,10397,14827,10248,14803,9997,14774,9771,14743,9578,14710,9407,14674,9259,14637,9048,14596,8826,14555,8632,14514,8464,14471,8317,14427,8182,15139,12008,15139,12008,15138,12008,15137,12007,15135,12003,15130,11990,15124,11969,15115,11929,15102,11872,15086,11794,15064,11693,15041,11581,15013,11459,14987,11336,14966,11170,14944,10944,14921,10738,14898,10552,14875,10387,14850,10239,14824,9983,14794,9758,14762,9563,14728,9392,14692,9244,14653,9014,14611,8791,14569,8597,14526,8427,14481,8281,14436,8110,14391,7885,15188,11617,15188,11617,15187,11617,15186,11618,15183,11617,15179,11612,15173,11601,15163,11581,15150,11546,15133,11495,15110,11427,15083,11346,15051,11246,15024,11057,14996,10868,14967,10687,14938,10517,14911,10362,14882,10206,14853,9956,14821,9737,14787,9543,14752,9375,14715,9228,14675,8980,14632,8760,14589,8565,14544,8395,14498,8248,14451,8049,14404,7824,14357,7630,15228,11298,15228,11298,15227,11299,15226,11301,15223,11303,15219,11302,15213,11299,15204,11290,15191,11271,15174,11217,15150,11129,15119,11015,15087,10886,15057,10744,15024,10599,14990,10455,14957,10318,14924,10143,14891,9911,14856,9701,14820,9516,14782,9352,14744,9200,14703,8946,14659,8725,14615,8533,14568,8366,14521,8220,14472,7992,14423,7770,14374,7578,14315,7408,15260,10819,15260,10819,15259,10822,15258,10826,15256,10832,15251,10836,15246,10841,15237,10838,15225,10821,15207,10788,15183,10734,15151,10660,15120,10571,15087,10469,15049,10359,15012,10249,14974,10041,14937,9837,14900,9647,14860,9475,14820,9320,14779,9147,14736,8902,14691,8688,14646,8499,14598,8335,14549,8189,14499,7940,14448,7720,14397,7529,14347,7363,14256,7218,15285,10410,15285,10411,15285,10413,15284,10418,15282,10425,15278,10434,15272,10442,15264,10449,15252,10445,15235,10433,15210,10403,15179,10358,15149,10301,15113,10218,15073,10059,15033,9894,14991,9726,14951,9565,14909,9413,14865,9273,14822,9073,14777,8845,14730,8641,14682,8459,14633,8300,14583,8129,14531,7883,14479,7670,14426,7482,14373,7321,14305,7176,14201,6939,15305,9939,15305,9940,15305,9945,15304,9955,15302,9967,15298,9989,15293,10010,15286,10033,15274,10044,15258,10045,15233,10022,15205,9975,15174,9903,15136,9808,15095,9697,15053,9578,15009,9451,14965,9327,14918,9198,14871,8973,14825,8766,14775,8579,14725,8408,14675,8259,14622,8058,14569,7821,14515,7615,14460,7435,14405,7276,14350,7108,14256,6866,14149,6653,15321,9444,15321,9445,15321,9448,15320,9458,15317,9470,15314,9490,15310,9515,15302,9540,15292,9562,15276,9579,15251,9577,15226,9559,15195,9519,15156,9463,15116,9389,15071,9304,15025,9208,14978,9023,14927,8838,14878,8661,14827,8496,14774,8344,14722,8206,14667,7973,14612,7749,14556,7555,14499,7382,14443,7229,14385,7025,14322,6791,14210,6588,14100,6409,15333,8920,15333,8921,15332,8927,15332,8943,15329,8965,15326,9002,15322,9048,15316,9106,15307,9162,15291,9204,15267,9221,15244,9221,15212,9196,15175,9134,15133,9043,15088,8930,15040,8801,14990,8665,14938,8526,14886,8391,14830,8261,14775,8087,14719,7866,14661,7664,14603,7482,14544,7322,14485,7178,14426,6936,14367,6713,14281,6517,14166,6348,14054,6198,15341,8360,15341,8361,15341,8366,15341,8379,15339,8399,15336,8431,15332,8473,15326,8527,15318,8585,15302,8632,15281,8670,15258,8690,15227,8690,15191,8664,15149,8612,15104,8543,15055,8456,15001,8360,14948,8259,14892,8122,14834,7923,14776,7734,14716,7558,14656,7397,14595,7250,14534,7070,14472,6835,14410,6628,14350,6443,14243,6283,14125,6135,14010,5889,15348,7715,15348,7717,15348,7725,15347,7745,15345,7780,15343,7836,15339,7905,15334,8e3,15326,8103,15310,8193,15293,8239,15270,8270,15240,8287,15204,8283,15163,8260,15118,8223,15067,8143,15014,8014,14958,7873,14899,7723,14839,7573,14778,7430,14715,7293,14652,7164,14588,6931,14524,6720,14460,6531,14396,6362,14330,6210,14207,6015,14086,5781,13969,5576,15352,7114,15352,7116,15352,7128,15352,7159,15350,7195,15348,7237,15345,7299,15340,7374,15332,7457,15317,7544,15301,7633,15280,7703,15251,7754,15216,7775,15176,7767,15131,7733,15079,7670,15026,7588,14967,7492,14906,7387,14844,7278,14779,7171,14714,6965,14648,6770,14581,6587,14515,6420,14448,6269,14382,6123,14299,5881,14172,5665,14049,5477,13929,5310,15355,6329,15355,6330,15355,6339,15355,6362,15353,6410,15351,6472,15349,6572,15344,6688,15337,6835,15323,6985,15309,7142,15287,7220,15260,7277,15226,7310,15188,7326,15142,7318,15090,7285,15036,7239,14976,7177,14914,7045,14849,6892,14782,6736,14714,6581,14645,6433,14576,6293,14506,6164,14438,5946,14369,5733,14270,5540,14140,5369,14014,5216,13892,5043,15357,5483,15357,5484,15357,5496,15357,5528,15356,5597,15354,5692,15351,5835,15347,6011,15339,6195,15328,6317,15314,6446,15293,6566,15268,6668,15235,6746,15197,6796,15152,6811,15101,6790,15046,6748,14985,6673,14921,6583,14854,6479,14785,6371,14714,6259,14643,6149,14571,5946,14499,5750,14428,5567,14358,5401,14242,5250,14109,5111,13980,4870,13856,4657,15359,4555,15359,4557,15358,4573,15358,4633,15357,4715,15355,4841,15353,5061,15349,5216,15342,5391,15331,5577,15318,5770,15299,5967,15274,6150,15243,6223,15206,6280,15161,6310,15111,6317,15055,6300,14994,6262,14928,6208,14860,6141,14788,5994,14715,5838,14641,5684,14566,5529,14492,5384,14418,5247,14346,5121,14216,4892,14079,4682,13948,4496,13822,4330,15359,3498,15359,3501,15359,3520,15359,3598,15358,3719,15356,3860,15355,4137,15351,4305,15344,4563,15334,4809,15321,5116,15303,5273,15280,5418,15250,5547,15214,5653,15170,5722,15120,5761,15064,5763,15002,5733,14935,5673,14865,5597,14792,5504,14716,5400,14640,5294,14563,5185,14486,5041,14410,4841,14335,4655,14191,4482,14051,4325,13918,4183,13790,4012,15360,2282,15360,2285,15360,2306,15360,2401,15359,2547,15357,2748,15355,3103,15352,3349,15345,3675,15336,4020,15324,4272,15307,4496,15285,4716,15255,4908,15220,5086,15178,5170,15128,5214,15072,5234,15010,5231,14943,5206,14871,5166,14796,5102,14718,4971,14639,4833,14559,4687,14480,4541,14402,4401,14315,4268,14167,4142,14025,3958,13888,3747,13759,3556,15360,923,15360,925,15360,946,15360,1052,15359,1214,15357,1494,15356,1892,15352,2274,15346,2663,15338,3099,15326,3393,15309,3679,15288,3980,15260,4183,15226,4325,15185,4437,15136,4517,15080,4570,15018,4591,14950,4581,14877,4545,14800,4485,14720,4411,14638,4325,14556,4231,14475,4136,14395,3988,14297,3803,14145,3628,13999,3465,13861,3314,13729,3177,15360,263,15360,264,15360,272,15360,325,15359,407,15358,548,15356,780,15352,1144,15347,1580,15339,2099,15328,2425,15312,2795,15292,3133,15264,3329,15232,3517,15191,3689,15143,3819,15088,3923,15025,3978,14956,3999,14882,3979,14804,3931,14722,3855,14639,3756,14554,3645,14470,3529,14388,3409,14279,3289,14124,3173,13975,3055,13834,2848,13701,2658,15360,49,15360,49,15360,52,15360,75,15359,111,15358,201,15356,283,15353,519,15348,726,15340,1045,15329,1415,15314,1795,15295,2173,15269,2410,15237,2649,15197,2866,15150,3054,15095,3140,15032,3196,14963,3228,14888,3236,14808,3224,14725,3191,14639,3146,14553,3088,14466,2976,14382,2836,14262,2692,14103,2549,13952,2409,13808,2278,13674,2154,15360,4,15360,4,15360,4,15360,13,15359,33,15358,59,15357,112,15353,199,15348,302,15341,456,15331,628,15316,827,15297,1082,15272,1332,15241,1601,15202,1851,15156,2069,15101,2172,15039,2256,14970,2314,14894,2348,14813,2358,14728,2344,14640,2311,14551,2263,14463,2203,14376,2133,14247,2059,14084,1915,13930,1761,13784,1609,13648,1464,15360,0,15360,0,15360,0,15360,3,15359,18,15358,26,15357,53,15354,80,15348,97,15341,165,15332,238,15318,326,15299,427,15275,529,15245,654,15207,771,15161,885,15108,994,15046,1089,14976,1170,14900,1229,14817,1266,14731,1284,14641,1282,14550,1260,14460,1223,14370,1174,14232,1116,14066,1050,13909,981,13761,910,13623,839]),Jn=null;function Cm(){return Jn===null&&(Jn=new ir(Am,32,32,Ja,Bi),Jn.minFilter=rn,Jn.magFilter=rn,Jn.wrapS=Cn,Jn.wrapT=Cn,Jn.generateMipmaps=!1,Jn.needsUpdate=!0),Jn}var Po=class{constructor(e={}){let{canvas:t=Eh(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1}=e;this.isWebGLRenderer=!0;let f;if(n!==null){if(typeof WebGLRenderingContext!="undefined"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");f=n.getContextAttributes().alpha}else f=a;let m=new Set([Qa,Ka,Za]),g=new Set([Mn,gi,Ms,Ss,qa,Ya]),x=new Uint32Array(4),p=new Int32Array(4),y=null,S=null,E=[],A=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=$n,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let T=this,C=!1;this._outputColorSpace=$t;let D=0,b=0,_=null,R=-1,F=null,z=new pt,G=new pt,$=null,X=new Ze(0),re=0,H=t.width,ae=t.height,oe=1,Oe=null,qe=null,st=new pt(0,0,H,ae),ut=new pt(0,0,H,ae),dt=!1,Y=new vs,K=!1,ye=!1,We=new _t,Ee=new L,Qe=new pt,Ct={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Je=!1;function vt(){return _===null?oe:1}let I=n;function Ye(M,U){return t.getContext(M,U)}try{let M={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"181"}`),t.addEventListener("webglcontextlost",ne,!1),t.addEventListener("webglcontextrestored",J,!1),t.addEventListener("webglcontextcreationerror",be,!1),I===null){let U="webgl2";if(I=Ye(U,M),I===null)throw Ye(U)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(M){throw M("WebGLRenderer: "+M.message),M}let je,ct,Se,Mt,Ae,Ge,w,v,B,q,j,V,Ce,de,Le,Te,ee,le,ze,Be,_e,Ve,P,fe;function he(){je=new Wp(I),je.init(),Ve=new bm(I,je),ct=new Fp(I,je,e,Ve),Se=new vm(I,je),ct.reversedDepthBuffer&&d&&Se.buffers.depth.setReversed(!0),Mt=new Yp(I),Ae=new am,Ge=new ym(I,je,Se,Ae,ct,Ve,Mt),w=new Op(T),v=new Hp(T),B=new Ju(I),P=new Dp(I,B),q=new Xp(I,B,Mt,P),j=new Zp(I,q,B,Mt),ze=new $p(I,ct,Ge),Te=new Np(Ae),V=new rm(T,w,v,je,ct,P,Te),Ce=new Em(T,Ae),de=new lm,Le=new pm(je),le=new Lp(T,w,v,Se,j,f,c),ee=new gm(T,j,ct),fe=new wm(I,Mt,ct,Se),Be=new Up(I,je,Mt),_e=new qp(I,je,Mt),Mt.programs=V.programs,T.capabilities=ct,T.extensions=je,T.properties=Ae,T.renderLists=de,T.shadowMap=ee,T.state=Se,T.info=Mt}he();let ue=new sc(T,I);this.xr=ue,this.getContext=function(){return I},this.getContextAttributes=function(){return I.getContextAttributes()},this.forceContextLoss=function(){let M=je.get("WEBGL_lose_context");M&&M.loseContext()},this.forceContextRestore=function(){let M=je.get("WEBGL_lose_context");M&&M.restoreContext()},this.getPixelRatio=function(){return oe},this.setPixelRatio=function(M){M!==void 0&&(oe=M,this.setSize(H,ae,!1))},this.getSize=function(M){return M.set(H,ae)},this.setSize=function(M,U,O=!0){if(ue.isPresenting){He("WebGLRenderer: Can't change size while VR device is presenting.");return}H=M,ae=U,t.width=Math.floor(M*oe),t.height=Math.floor(U*oe),O===!0&&(t.style.width=M+"px",t.style.height=U+"px"),this.setViewport(0,0,M,U)},this.getDrawingBufferSize=function(M){return M.set(H*oe,ae*oe).floor()},this.setDrawingBufferSize=function(M,U,O){H=M,ae=U,oe=O,t.width=Math.floor(M*O),t.height=Math.floor(U*O),this.setViewport(0,0,M,U)},this.getCurrentViewport=function(M){return M.copy(z)},this.getViewport=function(M){return M.copy(st)},this.setViewport=function(M,U,O,k){M.isVector4?st.set(M.x,M.y,M.z,M.w):st.set(M,U,O,k),Se.viewport(z.copy(st).multiplyScalar(oe).round())},this.getScissor=function(M){return M.copy(ut)},this.setScissor=function(M,U,O,k){M.isVector4?ut.set(M.x,M.y,M.z,M.w):ut.set(M,U,O,k),Se.scissor(G.copy(ut).multiplyScalar(oe).round())},this.getScissorTest=function(){return dt},this.setScissorTest=function(M){Se.setScissorTest(dt=M)},this.setOpaqueSort=function(M){Oe=M},this.setTransparentSort=function(M){qe=M},this.getClearColor=function(M){return M.copy(le.getClearColor())},this.setClearColor=function(){le.setClearColor(...arguments)},this.getClearAlpha=function(){return le.getClearAlpha()},this.setClearAlpha=function(){le.setClearAlpha(...arguments)},this.clear=function(M=!0,U=!0,O=!0){let k=0;if(M){let N=!1;if(_!==null){let se=_.texture.format;N=m.has(se)}if(N){let se=_.texture.type,me=g.has(se),Me=le.getClearColor(),ve=le.getClearAlpha(),Pe=Me.r,ke=Me.g,we=Me.b;me?(x[0]=Pe,x[1]=ke,x[2]=we,x[3]=ve,I.clearBufferuiv(I.COLOR,0,x)):(p[0]=Pe,p[1]=ke,p[2]=we,p[3]=ve,I.clearBufferiv(I.COLOR,0,p))}else k|=I.COLOR_BUFFER_BIT}U&&(k|=I.DEPTH_BUFFER_BIT),O&&(k|=I.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),I.clear(k)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",ne,!1),t.removeEventListener("webglcontextrestored",J,!1),t.removeEventListener("webglcontextcreationerror",be,!1),le.dispose(),de.dispose(),Le.dispose(),Ae.dispose(),w.dispose(),v.dispose(),j.dispose(),P.dispose(),fe.dispose(),V.dispose(),ue.dispose(),ue.removeEventListener("sessionstart",Hi),ue.removeEventListener("sessionend",Rr),cn.stop()};function ne(M){M.preventDefault(),$s("WebGLRenderer: Context Lost."),C=!0}function J(){$s("WebGLRenderer: Context Restored."),C=!1;let M=Mt.autoReset,U=ee.enabled,O=ee.autoUpdate,k=ee.needsUpdate,N=ee.type;he(),Mt.autoReset=M,ee.enabled=U,ee.autoUpdate=O,ee.needsUpdate=k,ee.type=N}function be(M){tt("WebGLRenderer: A WebGL context could not be created. Reason: ",M.statusMessage)}function Ie(M){let U=M.target;U.removeEventListener("dispose",Ie),xt(U)}function xt(M){ht(M),Ae.remove(M)}function ht(M){let U=Ae.get(M).programs;U!==void 0&&(U.forEach(function(O){V.releaseProgram(O)}),M.isShaderMaterial&&V.releaseShaderCache(M))}this.renderBufferDirect=function(M,U,O,k,N,se){U===null&&(U=Ct);let me=N.isMesh&&N.matrixWorld.determinant()<0,Me=Fn(M,U,O,k,N);Se.setMaterial(k,me);let ve=O.index,Pe=1;if(k.wireframe===!0){if(ve=q.getWireframeAttribute(O),ve===void 0)return;Pe=2}let ke=O.drawRange,we=O.attributes.position,et=ke.start*Pe,at=(ke.start+ke.count)*Pe;se!==null&&(et=Math.max(et,se.start*Pe),at=Math.min(at,(se.start+se.count)*Pe)),ve!==null?(et=Math.max(et,0),at=Math.min(at,ve.count)):we!=null&&(et=Math.max(et,0),at=Math.min(at,we.count));let yt=at-et;if(yt<0||yt===1/0)return;P.setup(N,k,Me,O,ve);let St,ft=Be;if(ve!==null&&(St=B.get(ve),ft=_e,ft.setIndex(St)),N.isMesh)k.wireframe===!0?(Se.setLineWidth(k.wireframeLinewidth*vt()),ft.setMode(I.LINES)):ft.setMode(I.TRIANGLES);else if(N.isLine){let De=k.linewidth;De===void 0&&(De=1),Se.setLineWidth(De*vt()),N.isLineSegments?ft.setMode(I.LINES):N.isLineLoop?ft.setMode(I.LINE_LOOP):ft.setMode(I.LINE_STRIP)}else N.isPoints?ft.setMode(I.POINTS):N.isSprite&&ft.setMode(I.TRIANGLES);if(N.isBatchedMesh)if(N._multiDrawInstances!==null)xs("WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),ft.renderMultiDrawInstances(N._multiDrawStarts,N._multiDrawCounts,N._multiDrawCount,N._multiDrawInstances);else if(je.get("WEBGL_multi_draw"))ft.renderMultiDraw(N._multiDrawStarts,N._multiDrawCounts,N._multiDrawCount);else{let De=N._multiDrawStarts,W=N._multiDrawCounts,Q=N._multiDrawCount,Z=ve?B.get(ve).bytesPerElement:1,xe=Ae.get(k).currentProgram.getUniforms();for(let te=0;te<Q;te++)xe.setValue(I,"_gl_DrawID",te),ft.render(De[te]/Z,W[te])}else if(N.isInstancedMesh)ft.renderInstances(et,yt,N.count);else if(O.isInstancedBufferGeometry){let De=O._maxInstanceCount!==void 0?O._maxInstanceCount:1/0,W=Math.min(O.instanceCount,De);ft.renderInstances(et,yt,W)}else ft.render(et,yt)};function Kt(M,U,O){M.transparent===!0&&M.side===Wt&&M.forceSinglePass===!1?(M.side=kt,M.needsUpdate=!0,ti(M,U,O),M.side=Hn,M.needsUpdate=!0,ti(M,U,O),M.side=Wt):ti(M,U,O)}this.compile=function(M,U,O=null){O===null&&(O=M),S=Le.get(O),S.init(U),A.push(S),O.traverseVisible(function(N){N.isLight&&N.layers.test(U.layers)&&(S.pushLight(N),N.castShadow&&S.pushShadow(N))}),M!==O&&M.traverseVisible(function(N){N.isLight&&N.layers.test(U.layers)&&(S.pushLight(N),N.castShadow&&S.pushShadow(N))}),S.setupLights();let k=new Set;return M.traverse(function(N){if(!(N.isMesh||N.isPoints||N.isLine||N.isSprite))return;let se=N.material;if(se)if(Array.isArray(se))for(let me=0;me<se.length;me++){let Me=se[me];Kt(Me,O,N),k.add(Me)}else Kt(se,O,N),k.add(se)}),S=A.pop(),k},this.compileAsync=function(M,U,O=null){let k=this.compile(M,U,O);return new Promise(N=>{function se(){if(k.forEach(function(me){Ae.get(me).currentProgram.isReady()&&k.delete(me)}),k.size===0){N(M);return}setTimeout(se,10)}je.get("KHR_parallel_shader_compile")!==null?se():setTimeout(se,10)})};let qt=null;function Tn(M){qt&&qt(M)}function Hi(){cn.stop()}function Rr(){cn.start()}let cn=new jh;cn.setAnimationLoop(Tn),typeof self!="undefined"&&cn.setContext(self),this.setAnimationLoop=function(M){qt=M,ue.setAnimationLoop(M),M===null?cn.stop():cn.start()},ue.addEventListener("sessionstart",Hi),ue.addEventListener("sessionend",Rr),this.render=function(M,U){if(U!==void 0&&U.isCamera!==!0){tt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(C===!0)return;if(M.matrixWorldAutoUpdate===!0&&M.updateMatrixWorld(),U.parent===null&&U.matrixWorldAutoUpdate===!0&&U.updateMatrixWorld(),ue.enabled===!0&&ue.isPresenting===!0&&(ue.cameraAutoUpdate===!0&&ue.updateCamera(U),U=ue.getCamera()),M.isScene===!0&&M.onBeforeRender(T,M,U,_),S=Le.get(M,A.length),S.init(U),A.push(S),We.multiplyMatrices(U.projectionMatrix,U.matrixWorldInverse),Y.setFromProjectionMatrix(We,vn,U.reversedDepth),ye=this.localClippingEnabled,K=Te.init(this.clippingPlanes,ye),y=de.get(M,E.length),y.init(),E.push(y),ue.enabled===!0&&ue.isPresenting===!0){let se=T.xr.getDepthSensingMesh();se!==null&&Mi(se,U,-1/0,T.sortObjects)}Mi(M,U,0,T.sortObjects),y.finish(),T.sortObjects===!0&&y.sort(Oe,qe),Je=ue.enabled===!1||ue.isPresenting===!1||ue.hasDepthSensing()===!1,Je&&le.addToRenderList(y,M),this.info.render.frame++,K===!0&&Te.beginShadows();let O=S.state.shadowsArray;ee.render(O,M,U),K===!0&&Te.endShadows(),this.info.autoReset===!0&&this.info.reset();let k=y.opaque,N=y.transmissive;if(S.setupLights(),U.isArrayCamera){let se=U.cameras;if(N.length>0)for(let me=0,Me=se.length;me<Me;me++){let ve=se[me];Wi(k,N,M,ve)}Je&&le.render(M);for(let me=0,Me=se.length;me<Me;me++){let ve=se[me];ei(y,M,ve,ve.viewport)}}else N.length>0&&Wi(k,N,M,U),Je&&le.render(M),ei(y,M,U);_!==null&&b===0&&(Ge.updateMultisampleRenderTarget(_),Ge.updateRenderTargetMipmap(_)),M.isScene===!0&&M.onAfterRender(T,M,U),P.resetDefaultState(),R=-1,F=null,A.pop(),A.length>0?(S=A[A.length-1],K===!0&&Te.setGlobalState(T.clippingPlanes,S.state.camera)):S=null,E.pop(),E.length>0?y=E[E.length-1]:y=null};function Mi(M,U,O,k){if(M.visible===!1)return;if(M.layers.test(U.layers)){if(M.isGroup)O=M.renderOrder;else if(M.isLOD)M.autoUpdate===!0&&M.update(U);else if(M.isLight)S.pushLight(M),M.castShadow&&S.pushShadow(M);else if(M.isSprite){if(!M.frustumCulled||Y.intersectsSprite(M)){k&&Qe.setFromMatrixPosition(M.matrixWorld).applyMatrix4(We);let me=j.update(M),Me=M.material;Me.visible&&y.push(M,me,Me,O,Qe.z,null)}}else if((M.isMesh||M.isLine||M.isPoints)&&(!M.frustumCulled||Y.intersectsObject(M))){let me=j.update(M),Me=M.material;if(k&&(M.boundingSphere!==void 0?(M.boundingSphere===null&&M.computeBoundingSphere(),Qe.copy(M.boundingSphere.center)):(me.boundingSphere===null&&me.computeBoundingSphere(),Qe.copy(me.boundingSphere.center)),Qe.applyMatrix4(M.matrixWorld).applyMatrix4(We)),Array.isArray(Me)){let ve=me.groups;for(let Pe=0,ke=ve.length;Pe<ke;Pe++){let we=ve[Pe],et=Me[we.materialIndex];et&&et.visible&&y.push(M,me,et,O,Qe.z,we)}}else Me.visible&&y.push(M,me,Me,O,Qe.z,null)}}let se=M.children;for(let me=0,Me=se.length;me<Me;me++)Mi(se[me],U,O,k)}function ei(M,U,O,k){let{opaque:N,transmissive:se,transparent:me}=M;S.setupLightsView(O),K===!0&&Te.setGlobalState(T.clippingPlanes,O),k&&Se.viewport(z.copy(k)),N.length>0&&Xi(N,U,O),se.length>0&&Xi(se,U,O),me.length>0&&Xi(me,U,O),Se.buffers.depth.setTest(!0),Se.buffers.depth.setMask(!0),Se.buffers.color.setMask(!0),Se.setPolygonOffset(!1)}function Wi(M,U,O,k){if((O.isScene===!0?O.overrideMaterial:null)!==null)return;S.state.transmissionRenderTarget[k.id]===void 0&&(S.state.transmissionRenderTarget[k.id]=new Rn(1,1,{generateMipmaps:!0,type:je.has("EXT_color_buffer_half_float")||je.has("EXT_color_buffer_float")?Bi:Mn,minFilter:xi,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:ot.workingColorSpace}));let se=S.state.transmissionRenderTarget[k.id],me=k.viewport||z;se.setSize(me.z*T.transmissionResolutionScale,me.w*T.transmissionResolutionScale);let Me=T.getRenderTarget(),ve=T.getActiveCubeFace(),Pe=T.getActiveMipmapLevel();T.setRenderTarget(se),T.getClearColor(X),re=T.getClearAlpha(),re<1&&T.setClearColor(16777215,.5),T.clear(),Je&&le.render(O);let ke=T.toneMapping;T.toneMapping=$n;let we=k.viewport;if(k.viewport!==void 0&&(k.viewport=void 0),S.setupLightsView(k),K===!0&&Te.setGlobalState(T.clippingPlanes,k),Xi(M,O,k),Ge.updateMultisampleRenderTarget(se),Ge.updateRenderTargetMipmap(se),je.has("WEBGL_multisampled_render_to_texture")===!1){let et=!1;for(let at=0,yt=U.length;at<yt;at++){let St=U[at],{object:ft,geometry:De,material:W,group:Q}=St;if(W.side===Wt&&ft.layers.test(k.layers)){let Z=W.side;W.side=kt,W.needsUpdate=!0,Ir(ft,O,k,De,W,Q),W.side=Z,W.needsUpdate=!0,et=!0}}et===!0&&(Ge.updateMultisampleRenderTarget(se),Ge.updateRenderTargetMipmap(se))}T.setRenderTarget(Me,ve,Pe),T.setClearColor(X,re),we!==void 0&&(k.viewport=we),T.toneMapping=ke}function Xi(M,U,O){let k=U.isScene===!0?U.overrideMaterial:null;for(let N=0,se=M.length;N<se;N++){let me=M[N],{object:Me,geometry:ve,group:Pe}=me,ke=me.material;ke.allowOverride===!0&&k!==null&&(ke=k),Me.layers.test(O.layers)&&Ir(Me,U,O,ve,ke,Pe)}}function Ir(M,U,O,k,N,se){M.onBeforeRender(T,U,O,k,N,se),M.modelViewMatrix.multiplyMatrices(O.matrixWorldInverse,M.matrixWorld),M.normalMatrix.getNormalMatrix(M.modelViewMatrix),N.onBeforeRender(T,U,O,k,M,se),N.transparent===!0&&N.side===Wt&&N.forceSinglePass===!1?(N.side=kt,N.needsUpdate=!0,T.renderBufferDirect(O,U,k,N,M,se),N.side=Hn,N.needsUpdate=!0,T.renderBufferDirect(O,U,k,N,M,se),N.side=Wt):T.renderBufferDirect(O,U,k,N,M,se),M.onAfterRender(T,U,O,k,N,se)}function ti(M,U,O){U.isScene!==!0&&(U=Ct);let k=Ae.get(M),N=S.state.lights,se=S.state.shadowsArray,me=N.state.version,Me=V.getParameters(M,N.state,se,U,O),ve=V.getProgramCacheKey(Me),Pe=k.programs;k.environment=M.isMeshStandardMaterial?U.environment:null,k.fog=U.fog,k.envMap=(M.isMeshStandardMaterial?v:w).get(M.envMap||k.environment),k.envMapRotation=k.environment!==null&&M.envMap===null?U.environmentRotation:M.envMapRotation,Pe===void 0&&(M.addEventListener("dispose",Ie),Pe=new Map,k.programs=Pe);let ke=Pe.get(ve);if(ke!==void 0){if(k.currentProgram===ke&&k.lightsStateVersion===me)return qi(M,Me),ke}else Me.uniforms=V.getUniforms(M),M.onBeforeCompile(Me,T),ke=V.acquireProgram(Me,ve),Pe.set(ve,ke),k.uniforms=Me.uniforms;let we=k.uniforms;return(!M.isShaderMaterial&&!M.isRawShaderMaterial||M.clipping===!0)&&(we.clippingPlanes=Te.uniform),qi(M,Me),k.needsLights=Pr(M),k.lightsStateVersion=me,k.needsLights&&(we.ambientLightColor.value=N.state.ambient,we.lightProbe.value=N.state.probe,we.directionalLights.value=N.state.directional,we.directionalLightShadows.value=N.state.directionalShadow,we.spotLights.value=N.state.spot,we.spotLightShadows.value=N.state.spotShadow,we.rectAreaLights.value=N.state.rectArea,we.ltc_1.value=N.state.rectAreaLTC1,we.ltc_2.value=N.state.rectAreaLTC2,we.pointLights.value=N.state.point,we.pointLightShadows.value=N.state.pointShadow,we.hemisphereLights.value=N.state.hemi,we.directionalShadowMap.value=N.state.directionalShadowMap,we.directionalShadowMatrix.value=N.state.directionalShadowMatrix,we.spotShadowMap.value=N.state.spotShadowMap,we.spotLightMatrix.value=N.state.spotLightMatrix,we.spotLightMap.value=N.state.spotLightMap,we.pointShadowMap.value=N.state.pointShadowMap,we.pointShadowMatrix.value=N.state.pointShadowMatrix),k.currentProgram=ke,k.uniformsList=null,ke}function En(M){if(M.uniformsList===null){let U=M.currentProgram.getUniforms();M.uniformsList=ws.seqWithValue(U.seq,M.uniforms)}return M.uniformsList}function qi(M,U){let O=Ae.get(M);O.outputColorSpace=U.outputColorSpace,O.batching=U.batching,O.batchingColor=U.batchingColor,O.instancing=U.instancing,O.instancingColor=U.instancingColor,O.instancingMorph=U.instancingMorph,O.skinning=U.skinning,O.morphTargets=U.morphTargets,O.morphNormals=U.morphNormals,O.morphColors=U.morphColors,O.morphTargetsCount=U.morphTargetsCount,O.numClippingPlanes=U.numClippingPlanes,O.numIntersection=U.numClipIntersection,O.vertexAlphas=U.vertexAlphas,O.vertexTangents=U.vertexTangents,O.toneMapping=U.toneMapping}function Fn(M,U,O,k,N){U.isScene!==!0&&(U=Ct),Ge.resetTextureUnits();let se=U.fog,me=k.isMeshStandardMaterial?U.environment:null,Me=_===null?T.outputColorSpace:_.isXRRenderTarget===!0?_.texture.colorSpace:Ii,ve=(k.isMeshStandardMaterial?v:w).get(k.envMap||me),Pe=k.vertexColors===!0&&!!O.attributes.color&&O.attributes.color.itemSize===4,ke=!!O.attributes.tangent&&(!!k.normalMap||k.anisotropy>0),we=!!O.morphAttributes.position,et=!!O.morphAttributes.normal,at=!!O.morphAttributes.color,yt=$n;k.toneMapped&&(_===null||_.isXRRenderTarget===!0)&&(yt=T.toneMapping);let St=O.morphAttributes.position||O.morphAttributes.normal||O.morphAttributes.color,ft=St!==void 0?St.length:0,De=Ae.get(k),W=S.state.lights;if(K===!0&&(ye===!0||M!==F)){let ie=M===F&&k.id===R;Te.setState(k,M,ie)}let Q=!1;k.version===De.__version?(De.needsLights&&De.lightsStateVersion!==W.state.version||De.outputColorSpace!==Me||N.isBatchedMesh&&De.batching===!1||!N.isBatchedMesh&&De.batching===!0||N.isBatchedMesh&&De.batchingColor===!0&&N.colorTexture===null||N.isBatchedMesh&&De.batchingColor===!1&&N.colorTexture!==null||N.isInstancedMesh&&De.instancing===!1||!N.isInstancedMesh&&De.instancing===!0||N.isSkinnedMesh&&De.skinning===!1||!N.isSkinnedMesh&&De.skinning===!0||N.isInstancedMesh&&De.instancingColor===!0&&N.instanceColor===null||N.isInstancedMesh&&De.instancingColor===!1&&N.instanceColor!==null||N.isInstancedMesh&&De.instancingMorph===!0&&N.morphTexture===null||N.isInstancedMesh&&De.instancingMorph===!1&&N.morphTexture!==null||De.envMap!==ve||k.fog===!0&&De.fog!==se||De.numClippingPlanes!==void 0&&(De.numClippingPlanes!==Te.numPlanes||De.numIntersection!==Te.numIntersection)||De.vertexAlphas!==Pe||De.vertexTangents!==ke||De.morphTargets!==we||De.morphNormals!==et||De.morphColors!==at||De.toneMapping!==yt||De.morphTargetsCount!==ft)&&(Q=!0):(Q=!0,De.__version=k.version);let Z=De.currentProgram;Q===!0&&(Z=ti(k,U,N));let xe=!1,te=!1,Re=!1,ge=Z.getUniforms(),Ue=De.uniforms;if(Se.useProgram(Z.program)&&(xe=!0,te=!0,Re=!0),k.id!==R&&(R=k.id,te=!0),xe||F!==M){Se.buffers.depth.getReversed()&&M.reversedDepth!==!0&&(M._reversedDepth=!0,M.updateProjectionMatrix()),ge.setValue(I,"projectionMatrix",M.projectionMatrix),ge.setValue(I,"viewMatrix",M.matrixWorldInverse);let ce=ge.map.cameraPosition;ce!==void 0&&ce.setValue(I,Ee.setFromMatrixPosition(M.matrixWorld)),ct.logarithmicDepthBuffer&&ge.setValue(I,"logDepthBufFC",2/(Math.log(M.far+1)/Math.LN2)),(k.isMeshPhongMaterial||k.isMeshToonMaterial||k.isMeshLambertMaterial||k.isMeshBasicMaterial||k.isMeshStandardMaterial||k.isShaderMaterial)&&ge.setValue(I,"isOrthographic",M.isOrthographicCamera===!0),F!==M&&(F=M,te=!0,Re=!0)}if(N.isSkinnedMesh){ge.setOptional(I,N,"bindMatrix"),ge.setOptional(I,N,"bindMatrixInverse");let ie=N.skeleton;ie&&(ie.boneTexture===null&&ie.computeBoneTexture(),ge.setValue(I,"boneTexture",ie.boneTexture,Ge))}N.isBatchedMesh&&(ge.setOptional(I,N,"batchingTexture"),ge.setValue(I,"batchingTexture",N._matricesTexture,Ge),ge.setOptional(I,N,"batchingIdTexture"),ge.setValue(I,"batchingIdTexture",N._indirectTexture,Ge),ge.setOptional(I,N,"batchingColorTexture"),N._colorsTexture!==null&&ge.setValue(I,"batchingColorTexture",N._colorsTexture,Ge));let it=O.morphAttributes;if((it.position!==void 0||it.normal!==void 0||it.color!==void 0)&&ze.update(N,O,Z),(te||De.receiveShadow!==N.receiveShadow)&&(De.receiveShadow=N.receiveShadow,ge.setValue(I,"receiveShadow",N.receiveShadow)),k.isMeshGouraudMaterial&&k.envMap!==null&&(Ue.envMap.value=ve,Ue.flipEnvMap.value=ve.isCubeTexture&&ve.isRenderTargetTexture===!1?-1:1),k.isMeshStandardMaterial&&k.envMap===null&&U.environment!==null&&(Ue.envMapIntensity.value=U.environmentIntensity),Ue.dfgLUT!==void 0&&(Ue.dfgLUT.value=Cm()),te&&(ge.setValue(I,"toneMappingExposure",T.toneMappingExposure),De.needsLights&&Yi(Ue,Re),se&&k.fog===!0&&Ce.refreshFogUniforms(Ue,se),Ce.refreshMaterialUniforms(Ue,k,oe,ae,S.state.transmissionRenderTarget[M.id]),ws.upload(I,En(De),Ue,Ge)),k.isShaderMaterial&&k.uniformsNeedUpdate===!0&&(ws.upload(I,En(De),Ue,Ge),k.uniformsNeedUpdate=!1),k.isSpriteMaterial&&ge.setValue(I,"center",N.center),ge.setValue(I,"modelViewMatrix",N.modelViewMatrix),ge.setValue(I,"normalMatrix",N.normalMatrix),ge.setValue(I,"modelMatrix",N.matrixWorld),k.isShaderMaterial||k.isRawShaderMaterial){let ie=k.uniformsGroups;for(let ce=0,Et=ie.length;ce<Et;ce++){let Ft=ie[ce];fe.update(Ft,Z),fe.bind(Ft,Z)}}return Z}function Yi(M,U){M.ambientLightColor.needsUpdate=U,M.lightProbe.needsUpdate=U,M.directionalLights.needsUpdate=U,M.directionalLightShadows.needsUpdate=U,M.pointLights.needsUpdate=U,M.pointLightShadows.needsUpdate=U,M.spotLights.needsUpdate=U,M.spotLightShadows.needsUpdate=U,M.rectAreaLights.needsUpdate=U,M.hemisphereLights.needsUpdate=U}function Pr(M){return M.isMeshLambertMaterial||M.isMeshToonMaterial||M.isMeshPhongMaterial||M.isMeshStandardMaterial||M.isShadowMaterial||M.isShaderMaterial&&M.lights===!0}this.getActiveCubeFace=function(){return D},this.getActiveMipmapLevel=function(){return b},this.getRenderTarget=function(){return _},this.setRenderTargetTextures=function(M,U,O){let k=Ae.get(M);k.__autoAllocateDepthBuffer=M.resolveDepthBuffer===!1,k.__autoAllocateDepthBuffer===!1&&(k.__useRenderToTexture=!1),Ae.get(M.texture).__webglTexture=U,Ae.get(M.depthTexture).__webglTexture=k.__autoAllocateDepthBuffer?void 0:O,k.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(M,U){let O=Ae.get(M);O.__webglFramebuffer=U,O.__useDefaultFramebuffer=U===void 0};let rt=I.createFramebuffer();this.setRenderTarget=function(M,U=0,O=0){_=M,D=U,b=O;let k=!0,N=null,se=!1,me=!1;if(M){let ve=Ae.get(M);if(ve.__useDefaultFramebuffer!==void 0)Se.bindFramebuffer(I.FRAMEBUFFER,null),k=!1;else if(ve.__webglFramebuffer===void 0)Ge.setupRenderTarget(M);else if(ve.__hasExternalTextures)Ge.rebindTextures(M,Ae.get(M.texture).__webglTexture,Ae.get(M.depthTexture).__webglTexture);else if(M.depthBuffer){let we=M.depthTexture;if(ve.__boundDepthTexture!==we){if(we!==null&&Ae.has(we)&&(M.width!==we.image.width||M.height!==we.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");Ge.setupDepthRenderbuffer(M)}}let Pe=M.texture;(Pe.isData3DTexture||Pe.isDataArrayTexture||Pe.isCompressedArrayTexture)&&(me=!0);let ke=Ae.get(M).__webglFramebuffer;M.isWebGLCubeRenderTarget?(Array.isArray(ke[U])?N=ke[U][O]:N=ke[U],se=!0):M.samples>0&&Ge.useMultisampledRTT(M)===!1?N=Ae.get(M).__webglMultisampledFramebuffer:Array.isArray(ke)?N=ke[O]:N=ke,z.copy(M.viewport),G.copy(M.scissor),$=M.scissorTest}else z.copy(st).multiplyScalar(oe).floor(),G.copy(ut).multiplyScalar(oe).floor(),$=dt;if(O!==0&&(N=rt),Se.bindFramebuffer(I.FRAMEBUFFER,N)&&k&&Se.drawBuffers(M,N),Se.viewport(z),Se.scissor(G),Se.setScissorTest($),se){let ve=Ae.get(M.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_CUBE_MAP_POSITIVE_X+U,ve.__webglTexture,O)}else if(me){let ve=U;for(let Pe=0;Pe<M.textures.length;Pe++){let ke=Ae.get(M.textures[Pe]);I.framebufferTextureLayer(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0+Pe,ke.__webglTexture,O,ve)}}else if(M!==null&&O!==0){let ve=Ae.get(M.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,ve.__webglTexture,O)}R=-1},this.readRenderTargetPixels=function(M,U,O,k,N,se,me,Me=0){if(!(M&&M.isWebGLRenderTarget)){tt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let ve=Ae.get(M).__webglFramebuffer;if(M.isWebGLCubeRenderTarget&&me!==void 0&&(ve=ve[me]),ve){Se.bindFramebuffer(I.FRAMEBUFFER,ve);try{let Pe=M.textures[Me],ke=Pe.format,we=Pe.type;if(!ct.textureFormatReadable(ke)){tt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!ct.textureTypeReadable(we)){tt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}U>=0&&U<=M.width-k&&O>=0&&O<=M.height-N&&(M.textures.length>1&&I.readBuffer(I.COLOR_ATTACHMENT0+Me),I.readPixels(U,O,k,N,Ve.convert(ke),Ve.convert(we),se))}finally{let Pe=_!==null?Ae.get(_).__webglFramebuffer:null;Se.bindFramebuffer(I.FRAMEBUFFER,Pe)}}},this.readRenderTargetPixelsAsync=async function(M,U,O,k,N,se,me,Me=0){if(!(M&&M.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let ve=Ae.get(M).__webglFramebuffer;if(M.isWebGLCubeRenderTarget&&me!==void 0&&(ve=ve[me]),ve)if(U>=0&&U<=M.width-k&&O>=0&&O<=M.height-N){Se.bindFramebuffer(I.FRAMEBUFFER,ve);let Pe=M.textures[Me],ke=Pe.format,we=Pe.type;if(!ct.textureFormatReadable(ke))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!ct.textureTypeReadable(we))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let et=I.createBuffer();I.bindBuffer(I.PIXEL_PACK_BUFFER,et),I.bufferData(I.PIXEL_PACK_BUFFER,se.byteLength,I.STREAM_READ),M.textures.length>1&&I.readBuffer(I.COLOR_ATTACHMENT0+Me),I.readPixels(U,O,k,N,Ve.convert(ke),Ve.convert(we),0);let at=_!==null?Ae.get(_).__webglFramebuffer:null;Se.bindFramebuffer(I.FRAMEBUFFER,at);let yt=I.fenceSync(I.SYNC_GPU_COMMANDS_COMPLETE,0);return I.flush(),await wh(I,yt,4),I.bindBuffer(I.PIXEL_PACK_BUFFER,et),I.getBufferSubData(I.PIXEL_PACK_BUFFER,0,se),I.deleteBuffer(et),I.deleteSync(yt),se}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(M,U=null,O=0){let k=Math.pow(2,-O),N=Math.floor(M.image.width*k),se=Math.floor(M.image.height*k),me=U!==null?U.x:0,Me=U!==null?U.y:0;Ge.setTexture2D(M,0),I.copyTexSubImage2D(I.TEXTURE_2D,O,0,0,me,Me,N,se),Se.unbindTexture()};let Go=I.createFramebuffer(),Ho=I.createFramebuffer();this.copyTextureToTexture=function(M,U,O=null,k=null,N=0,se=null){se===null&&(N!==0?(xs("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),se=N,N=0):se=0);let me,Me,ve,Pe,ke,we,et,at,yt,St=M.isCompressedTexture?M.mipmaps[se]:M.image;if(O!==null)me=O.max.x-O.min.x,Me=O.max.y-O.min.y,ve=O.isBox3?O.max.z-O.min.z:1,Pe=O.min.x,ke=O.min.y,we=O.isBox3?O.min.z:0;else{let it=Math.pow(2,-N);me=Math.floor(St.width*it),Me=Math.floor(St.height*it),M.isDataArrayTexture?ve=St.depth:M.isData3DTexture?ve=Math.floor(St.depth*it):ve=1,Pe=0,ke=0,we=0}k!==null?(et=k.x,at=k.y,yt=k.z):(et=0,at=0,yt=0);let ft=Ve.convert(U.format),De=Ve.convert(U.type),W;U.isData3DTexture?(Ge.setTexture3D(U,0),W=I.TEXTURE_3D):U.isDataArrayTexture||U.isCompressedArrayTexture?(Ge.setTexture2DArray(U,0),W=I.TEXTURE_2D_ARRAY):(Ge.setTexture2D(U,0),W=I.TEXTURE_2D),I.pixelStorei(I.UNPACK_FLIP_Y_WEBGL,U.flipY),I.pixelStorei(I.UNPACK_PREMULTIPLY_ALPHA_WEBGL,U.premultiplyAlpha),I.pixelStorei(I.UNPACK_ALIGNMENT,U.unpackAlignment);let Q=I.getParameter(I.UNPACK_ROW_LENGTH),Z=I.getParameter(I.UNPACK_IMAGE_HEIGHT),xe=I.getParameter(I.UNPACK_SKIP_PIXELS),te=I.getParameter(I.UNPACK_SKIP_ROWS),Re=I.getParameter(I.UNPACK_SKIP_IMAGES);I.pixelStorei(I.UNPACK_ROW_LENGTH,St.width),I.pixelStorei(I.UNPACK_IMAGE_HEIGHT,St.height),I.pixelStorei(I.UNPACK_SKIP_PIXELS,Pe),I.pixelStorei(I.UNPACK_SKIP_ROWS,ke),I.pixelStorei(I.UNPACK_SKIP_IMAGES,we);let ge=M.isDataArrayTexture||M.isData3DTexture,Ue=U.isDataArrayTexture||U.isData3DTexture;if(M.isDepthTexture){let it=Ae.get(M),ie=Ae.get(U),ce=Ae.get(it.__renderTarget),Et=Ae.get(ie.__renderTarget);Se.bindFramebuffer(I.READ_FRAMEBUFFER,ce.__webglFramebuffer),Se.bindFramebuffer(I.DRAW_FRAMEBUFFER,Et.__webglFramebuffer);for(let Ft=0;Ft<ve;Ft++)ge&&(I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,Ae.get(M).__webglTexture,N,we+Ft),I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,Ae.get(U).__webglTexture,se,yt+Ft)),I.blitFramebuffer(Pe,ke,me,Me,et,at,me,Me,I.DEPTH_BUFFER_BIT,I.NEAREST);Se.bindFramebuffer(I.READ_FRAMEBUFFER,null),Se.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else if(N!==0||M.isRenderTargetTexture||Ae.has(M)){let it=Ae.get(M),ie=Ae.get(U);Se.bindFramebuffer(I.READ_FRAMEBUFFER,Go),Se.bindFramebuffer(I.DRAW_FRAMEBUFFER,Ho);for(let ce=0;ce<ve;ce++)ge?I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,it.__webglTexture,N,we+ce):I.framebufferTexture2D(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,it.__webglTexture,N),Ue?I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,ie.__webglTexture,se,yt+ce):I.framebufferTexture2D(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,ie.__webglTexture,se),N!==0?I.blitFramebuffer(Pe,ke,me,Me,et,at,me,Me,I.COLOR_BUFFER_BIT,I.NEAREST):Ue?I.copyTexSubImage3D(W,se,et,at,yt+ce,Pe,ke,me,Me):I.copyTexSubImage2D(W,se,et,at,Pe,ke,me,Me);Se.bindFramebuffer(I.READ_FRAMEBUFFER,null),Se.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else Ue?M.isDataTexture||M.isData3DTexture?I.texSubImage3D(W,se,et,at,yt,me,Me,ve,ft,De,St.data):U.isCompressedArrayTexture?I.compressedTexSubImage3D(W,se,et,at,yt,me,Me,ve,ft,St.data):I.texSubImage3D(W,se,et,at,yt,me,Me,ve,ft,De,St):M.isDataTexture?I.texSubImage2D(I.TEXTURE_2D,se,et,at,me,Me,ft,De,St.data):M.isCompressedTexture?I.compressedTexSubImage2D(I.TEXTURE_2D,se,et,at,St.width,St.height,ft,St.data):I.texSubImage2D(I.TEXTURE_2D,se,et,at,me,Me,ft,De,St);I.pixelStorei(I.UNPACK_ROW_LENGTH,Q),I.pixelStorei(I.UNPACK_IMAGE_HEIGHT,Z),I.pixelStorei(I.UNPACK_SKIP_PIXELS,xe),I.pixelStorei(I.UNPACK_SKIP_ROWS,te),I.pixelStorei(I.UNPACK_SKIP_IMAGES,Re),se===0&&U.generateMipmaps&&I.generateMipmap(W),Se.unbindTexture()},this.initRenderTarget=function(M){Ae.get(M).__webglFramebuffer===void 0&&Ge.setupRenderTarget(M)},this.initTexture=function(M){M.isCubeTexture?Ge.setTextureCube(M,0):M.isData3DTexture?Ge.setTexture3D(M,0):M.isDataArrayTexture||M.isCompressedArrayTexture?Ge.setTexture2DArray(M,0):Ge.setTexture2D(M,0),Se.unbindTexture()},this.resetState=function(){D=0,b=0,_=null,Se.reset(),P.reset()},typeof __THREE_DEVTOOLS__!="undefined"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return vn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=ot._getDrawingBufferColorSpace(e),t.unpackColorSpace=ot._getUnpackColorSpace()}};var Ar=new L;function fn(i,e,t,n,s,r){let a=2*Math.PI*s/4,o=Math.max(r-2*s,0),c=Math.PI/4;Ar.copy(e),Ar[n]=0,Ar.normalize();let l=.5*a/(a+o),h=1-Ar.angleTo(i)/c;return Math.sign(Ar[t])===1?h*l:o/(a+o)+l+l*(1-h)}var Cr=class i extends Jt{constructor(e=1,t=1,n=1,s=2,r=.1){let a=s*2+1;if(r=Math.min(e/2,t/2,n/2,r),super(1,1,1,a,a,a),this.type="RoundedBoxGeometry",this.parameters={width:e,height:t,depth:n,segments:s,radius:r},a===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let c=new L,l=new L,h=new L(e,t,n).divideScalar(2).subScalar(r),u=this.attributes.position.array,d=this.attributes.normal.array,f=this.attributes.uv.array,m=u.length/6,g=new L,x=.5/a;for(let p=0,y=0;p<u.length;p+=3,y+=2)switch(c.fromArray(u,p),l.copy(c),l.x-=Math.sign(l.x)*x,l.y-=Math.sign(l.y)*x,l.z-=Math.sign(l.z)*x,l.normalize(),u[p+0]=h.x*Math.sign(c.x)+l.x*r,u[p+1]=h.y*Math.sign(c.y)+l.y*r,u[p+2]=h.z*Math.sign(c.z)+l.z*r,d[p+0]=l.x,d[p+1]=l.y,d[p+2]=l.z,Math.floor(p/m)){case 0:g.set(1,0,0),f[y+0]=fn(g,l,"z","y",r,n),f[y+1]=1-fn(g,l,"y","z",r,t);break;case 1:g.set(-1,0,0),f[y+0]=1-fn(g,l,"z","y",r,n),f[y+1]=1-fn(g,l,"y","z",r,t);break;case 2:g.set(0,1,0),f[y+0]=1-fn(g,l,"x","z",r,e),f[y+1]=fn(g,l,"z","x",r,n);break;case 3:g.set(0,-1,0),f[y+0]=1-fn(g,l,"x","z",r,e),f[y+1]=1-fn(g,l,"z","x",r,n);break;case 4:g.set(0,0,1),f[y+0]=1-fn(g,l,"x","y",r,e),f[y+1]=1-fn(g,l,"y","x",r,t);break;case 5:g.set(0,0,-1),f[y+0]=fn(g,l,"x","y",r,e),f[y+1]=1-fn(g,l,"y","x",r,t);break}}static fromJSON(e){return new i(e.width,e.height,e.depth,e.segments,e.radius)}};var Uo=class extends Pi{constructor(){super();let e=new Jt;e.deleteAttribute("uv");let t=new bt({side:kt}),n=new bt,s=new mi(16777215,900,28,2);s.position.set(.418,16.199,.3),this.add(s);let r=new Ne(e,t);r.position.set(-.757,13.219,.717),r.scale.set(31.713,28.305,28.591),this.add(r);let a=new rr(e,n,6),o=new It;o.position.set(-10.906,2.009,1.846),o.rotation.set(0,-.195,0),o.scale.set(2.328,7.905,4.651),o.updateMatrix(),a.setMatrixAt(0,o.matrix),o.position.set(-5.607,-.754,-.758),o.rotation.set(0,.994,0),o.scale.set(1.97,1.534,3.955),o.updateMatrix(),a.setMatrixAt(1,o.matrix),o.position.set(6.167,.857,7.803),o.rotation.set(0,.561,0),o.scale.set(3.927,6.285,3.687),o.updateMatrix(),a.setMatrixAt(2,o.matrix),o.position.set(-2.017,.018,6.124),o.rotation.set(0,.333,0),o.scale.set(2.002,4.566,2.064),o.updateMatrix(),a.setMatrixAt(3,o.matrix),o.position.set(2.291,-.756,-2.621),o.rotation.set(0,-.286,0),o.scale.set(1.546,1.552,1.496),o.updateMatrix(),a.setMatrixAt(4,o.matrix),o.position.set(-2.193,-.369,-5.547),o.rotation.set(0,.516,0),o.scale.set(3.875,3.487,2.986),o.updateMatrix(),a.setMatrixAt(5,o.matrix),this.add(a);let c=new Ne(e,Rs(50));c.position.set(-16.116,14.37,8.208),c.scale.set(.1,2.428,2.739),this.add(c);let l=new Ne(e,Rs(50));l.position.set(-16.109,18.021,-8.207),l.scale.set(.1,2.425,2.751),this.add(l);let h=new Ne(e,Rs(17));h.position.set(14.904,12.198,-1.832),h.scale.set(.15,4.265,6.331),this.add(h);let u=new Ne(e,Rs(43));u.position.set(-.462,8.89,14.52),u.scale.set(4.38,5.441,.088),this.add(u);let d=new Ne(e,Rs(20));d.position.set(3.235,11.486,-12.541),d.scale.set(2.5,2,.1),this.add(d);let f=new Ne(e,Rs(100));f.position.set(0,20,0),f.scale.set(1,.1,1),this.add(f)}dispose(){let e=new Set;this.traverse(t=>{t.isMesh&&(e.add(t.geometry),e.add(t.material))});for(let t of e)t.dispose()}};function Rs(i){return new di({color:0,emissive:16777215,emissiveIntensity:i})}var su="data:font/woff2;base64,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";var ru="data:font/woff2;base64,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";var au="data:font/woff2;base64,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";var At=Math.PI*2,Oo=(i,e,t)=>Math.min(t,Math.max(e,i)),Dm=i=>i*i*(3-2*i),Ot=(i,e,t)=>Dm(Oo((i-e)/(t-e),0,1));function Bo(i){let e=i;return()=>(e=e*16807%2147483647,(e-1)/2147483646)}function cc(i,e){let t=document.createElement("canvas");return t.width=i,t.height=e,[t,t.getContext("2d")]}var ou={};function yi(i,e,t){let n=ou[i];(!n||n[0].width!==e||n[0].height!==t)&&(n=ou[i]=cc(e,t));let s=n[1];return s.setTransform(1,0,0,1,0,0),s.globalAlpha=1,s.globalCompositeOperation="source-over",s.filter="none",s.clearRect(0,0,e,t),n}var Is='"SW Fell", Georgia, serif',hu='"SW Cinzel", Georgia, serif',mv=(async()=>{try{let i=[new FontFace("SW Fell",`url(${su})`,{style:"italic"}),new FontFace("SW Fell",`url(${ru})`,{style:"normal"}),new FontFace("SW Cinzel",`url(${au})`,{weight:"700"})];await Promise.all(i.map(e=>e.load().then(t=>document.fonts.add(t))))}catch{}})(),Xe=768,en=1024,Kn="#2b1a0c",vi="rgba(92,58,22,.75)",lu="#fff1b8",lc="#e2b440",rc="#8a6414",ac={};function uu(i){if(ac[i])return ac[i];let[e,t]=cc(Xe,en),n=Bo(i>0?5:3);t.fillStyle="#f1e3c2",t.fillRect(0,0,Xe,en);for(let l=0;l<2600;l++)t.fillStyle=`rgba(${n()<.5?"120,90,40":"255,250,232"},${n()*.06})`,t.fillRect(n()*Xe,n()*en,2+n()*5,1+n()*3);for(let l=0;l<26;l++){t.strokeStyle=`rgba(120,90,40,${.03+n()*.04})`,t.lineWidth=1,t.beginPath();let h=n()*en;t.moveTo(0,h),t.bezierCurveTo(Xe*.3,h+6,Xe*.6,h-6,Xe,h+3),t.stroke()}let s=t.createRadialGradient(Xe/2,en/2,300,Xe/2,en/2,780);s.addColorStop(0,"rgba(0,0,0,0)"),s.addColorStop(1,"rgba(120,76,24,.32)"),t.fillStyle=s,t.fillRect(0,0,Xe,en);let r=i<0?Xe:0,a=t.createLinearGradient(r,0,r-i*-1*0+(i<0?-150:150),0);a.addColorStop(0,"rgba(70,40,10,.42)"),a.addColorStop(.35,"rgba(70,40,10,.12)"),a.addColorStop(1,"rgba(70,40,10,0)"),t.fillStyle=a,t.fillRect(i<0?Xe-150:0,0,150,en);let o=i<0?0:Xe,c=t.createLinearGradient(o,0,i<0?40:Xe-40,0);return c.addColorStop(0,"rgba(120,80,30,.3)"),c.addColorStop(1,"rgba(120,80,30,0)"),t.fillStyle=c,t.fillRect(i<0?0:Xe-40,0,40,en),ac[i]=e}function Qn(i,e,t,n,s,r){t<=0||(i.save(),i.strokeStyle=s,i.lineWidth=r,i.lineCap="round",i.lineJoin="round",t<1&&(i.setLineDash([n,n]),i.lineDashOffset=n*(1-t)),i.stroke(e),i.restore())}function du(i,e,t,n,s=1){if(s<=0)return;i.save(),i.globalAlpha=s,i.translate(e,t),i.rotate(-.75+Math.sin(n*9)*.05),i.fillStyle="rgba(60,30,10,.18)",i.beginPath(),i.ellipse(26,30,60,8,.75,0,At),i.fill();let r=new Path2D;r.moveTo(0,0),r.quadraticCurveTo(30,-26,150,-30),r.quadraticCurveTo(70,-6,0,0),r.moveTo(150,-30),r.quadraticCurveTo(80,4,6,2),i.fillStyle="#fbf6ee",i.strokeStyle="#7a5a40",i.lineWidth=1.4,i.fill(r),i.stroke(r),i.strokeStyle="#a08060",i.lineWidth=1;for(let o=1;o<7;o++)i.beginPath(),i.moveTo(16+o*18,-6-o*2.4),i.lineTo(26+o*18,-16-o*1.6),i.stroke();i.strokeStyle="#3a2410",i.lineWidth=2.4,i.beginPath(),i.moveTo(-2,1),i.lineTo(22,-6),i.stroke(),i.restore(),i.save(),i.globalCompositeOperation="lighter";let a=i.createRadialGradient(e,t,0,e,t,34);a.addColorStop(0,`rgba(255,220,130,${.55*s})`),a.addColorStop(.4,`rgba(200,140,255,${.22*s})`),a.addColorStop(1,"rgba(0,0,0,0)"),i.fillStyle=a,i.fillRect(e-34,t-34,68,68);for(let o=0;o<5;o++){let c=n*3+o*1.3,l=10+(n*40+o*13)%22;i.fillStyle=`rgba(255,236,170,${s*(1-l/32)})`,i.fillRect(e+Math.cos(c)*l,t-Math.abs(Math.sin(c))*l,2.4,2.4)}i.restore()}function Fo(i,e,t,n,s=70,r=95,a="m"+n){if(t>=1)return null;let o=4,[c,l]=yi(a,Math.ceil(i/o),Math.ceil(e/o)),h=Bo(n),u=[];l.setTransform(1/o,0,0,1/o,0,0);for(let f=0;f<s;f++)u.push({x:h()*i,y:h()*e,r:r*(.6+h()*.7)});u.sort((f,m)=>m.y-f.y+(f.x-m.x)*.15);let d=t*s;for(let f=0;f<s&&f<d+1;f++){let m=u[f],g=Oo(d-f,0,1),x=m.r*(.4+.6*g),p=l.createRadialGradient(m.x,m.y,x*.35,m.x,m.y,x);p.addColorStop(0,`rgba(0,0,0,${g})`),p.addColorStop(1,"rgba(0,0,0,0)"),l.fillStyle=p,l.fillRect(m.x-x,m.y-x,x*2,x*2)}return t>=1&&(l.fillStyle="#000",l.fillRect(0,0,i,e)),c}function No(i,e,t="k"){if(e===null)return i;let[n,s]=yi(t,i.width,i.height);return s.drawImage(i,0,0),s.globalCompositeOperation="destination-in",s.drawImage(e,0,0,i.width,i.height),n}function fu(i,e,t){let r=Xe-50,a=en-50,o=new Path2D;o.rect(50,50,r-50,a-50);let c=new Path2D;c.rect(63,63,r-50-26,a-50-26),Qn(i,o,Ot(e,0,.6),3400,vi,2.6),Qn(i,c,Ot(e,.1,.7),3300,vi,1.1);for(let[u,d,f,m]of[[63,63,1,1],[r-13,63,-1,1],[63,a-13,1,-1],[r-13,a-13,-1,-1]]){let g=new Path2D;g.moveTo(u,d+m*46),g.bezierCurveTo(u+f*4,d+m*16,u+f*16,d+m*4,u+f*46,d),g.moveTo(u+f*12,d+m*12),g.arc(u+f*18,d+m*18,6,0,At),g.moveTo(u+f*24,d+m*6),g.quadraticCurveTo(u+f*30,d+m*20,u+f*20,d+m*28),Qn(i,g,Ot(e,.5,.95),190,vi,1.6)}let l=en-118,h=new Path2D;h.moveTo(Xe/2-120,l),h.lineTo(Xe/2-22,l),h.moveTo(Xe/2+22,l),h.lineTo(Xe/2+120,l),h.moveTo(Xe/2,l-12),h.lineTo(Xe/2+12,l),h.lineTo(Xe/2,l+12),h.lineTo(Xe/2-12,l),h.closePath(),h.moveTo(Xe/2-120,l),h.quadraticCurveTo(Xe/2-140,l-14,Xe/2-150,l-2),h.moveTo(Xe/2+120,l),h.quadraticCurveTo(Xe/2+140,l-14,Xe/2+150,l-2),Qn(i,h,Ot(e,.55,1),420,vi,1.6),i.save(),i.globalAlpha=Ot(e,.8,1),i.fillStyle=vi,i.font=`italic 26px ${Is}`,i.textAlign="center",i.fillText("\u2014 "+t+" \u2014",Xe/2,en-76),i.restore()}function Um(i,e,t,n,s,r,a){if(r<=0)return;let o=new Path2D;o.rect(e,t,n,s),Qn(i,o,Ot(r,0,.25),2*(n+s),rc,3);let c=Ot(r,.15,.45);if(c>0){i.save(),i.globalAlpha=c;let u=i.createLinearGradient(e,t,e+n,t+s);u.addColorStop(0,"#4a2486"),u.addColorStop(1,"#22104a"),i.fillStyle=u,i.fillRect(e+4,t+4,n-8,s-8),i.strokeStyle="rgba(226,180,64,.55)",i.lineWidth=2,i.beginPath(),i.moveTo(e+14,t+s-16),i.bezierCurveTo(e+n*.2,t+s*.4,e+n*.9,t+s*.75,e+n*.82,t+18),i.stroke();for(let f=0;f<7;f++){let m=f/6,g=e+14+n*.7*m,x=t+s-16-(s-34)*m+Math.sin(m*5)*18;i.fillStyle="rgba(226,180,64,.55)",i.beginPath(),i.ellipse(g+8,x,7,3,-.7,0,At),i.fill()}let d=Bo(4);for(let f=0;f<26;f++)i.fillStyle=`rgba(255,236,170,${.25+d()*.5})`,i.fillRect(e+8+d()*(n-16),t+8+d()*(s-16),2,2);i.restore()}let l=Ot(r,.35,.6);if(l>0){i.save(),i.globalAlpha=l;let u=i.createLinearGradient(e,t,e+n,t+s);u.addColorStop(0,lu),u.addColorStop(.45,lc),u.addColorStop(1,rc),i.strokeStyle=u,i.lineWidth=5,i.strokeRect(e+3,t+3,n-6,s-6),i.lineWidth=1.5,i.strokeRect(e+11,t+11,n-22,s-22),i.restore()}let h=Ot(r,.45,.85);if(h>0){let[u,d]=yi("capL",n,s);d.font=`700 ${Math.round(s*.86)}px ${hu}`,d.textAlign="center",d.textBaseline="alphabetic";let f=d.createLinearGradient(0,0,n,s);f.addColorStop(0,lu),f.addColorStop(.4,lc),f.addColorStop(.75,rc),f.addColorStop(1,"#f3d36c"),d.lineWidth=6,d.strokeStyle="#1a0a30",d.strokeText("L",n/2+4,s*.8),d.fillStyle=f,d.fillText("L",n/2+4,s*.8),d.globalCompositeOperation="source-atop";let m=-n+n*3*(a*.25%1),g=d.createLinearGradient(m,0,m+n*.5,s);g.addColorStop(0,"rgba(255,255,255,0)"),g.addColorStop(.5,"rgba(255,255,255,.55)"),g.addColorStop(1,"rgba(255,255,255,0)"),d.fillStyle=g,d.fillRect(0,0,n,s);let x=Fo(n,s,h,31,24,60);i.drawImage(No(u,x,"cap"),e,t)}}var Fm=[{x:262,y:292,segs:[["aissez-moi vous",Kn]]},{x:262,y:356,segs:[["raconter une",Kn]]},{x:262,y:420,segs:[["histoire\u2026",Kn]]},{x:86,y:540,segs:[["Celle d\u2019un sorcier",Kn]]},{x:86,y:606,segs:[["du nom de ",Kn],["Tit","#5a2a9a"]],tit:1},{x:86,y:718,segs:[["et de ses deux",Kn]]},{x:86,y:784,segs:[["petits cousins.",Kn]]}],Ps={start:[0,3,5],count:[3,2,2],total:7};function zo(i,e){let[t,n]=yi("left",Xe,en);n.drawImage(uu(-1),0,0),fu(n,i.frame,1),n.save(),n.globalAlpha=Ot(i.frame,.3,.8),n.fillStyle="#6a3a14",n.font=`700 38px ${hu}`,n.textAlign="center",n.fillText("Chapitre premier",Xe/2,140),n.restore();let s=new Path2D;s.moveTo(Xe/2-170,168),s.lineTo(Xe/2+170,168),s.moveTo(Xe/2-6,168),s.arc(Xe/2,168,6,Math.PI,At*1.5),Qn(n,s,Ot(i.frame,.45,.9),320,vi,1.4),Um(n,86,232,160,196,i.cap,e),n.font=`italic 58px ${Is}`,n.textBaseline="alphabetic";let r=null;Fm.forEach((a,o)=>{let c=Oo(i.rows-o,0,1);if(c<=0)return;let l=a.segs.map(d=>d[0]).join(""),h=n.measureText(l).width;n.save(),n.beginPath(),n.rect(a.x-4,a.y-60,h*c+6,86),n.clip();let u=a.x;for(let[d,f]of a.segs)n.fillStyle=f,f!==Kn?(n.font=`italic 62px ${Is}`,n.save(),n.shadowColor="rgba(150,90,255,.35)",n.shadowBlur=8,n.fillText(d,u,a.y),n.restore()):n.fillText(d,u,a.y),u+=n.measureText(d).width,n.font=`italic 58px ${Is}`;n.restore(),c<1&&(r=[a.x+h*c,a.y-14])}),r&&du(n,r[0],r[1],e,i.quill);{let a=Ot(i.rows,6.6,7);if(a>0){n.save(),n.globalAlpha=a,n.fillStyle=vi,n.beginPath(),n.arc(Xe/2,858,17,0,At),n.arc(Xe/2+7,852,15,0,At,!0),n.fill("evenodd");for(let[o,c,l]of[[Xe/2-50,860,8],[Xe/2+50,860,8],[Xe/2-84,862,4],[Xe/2+84,862,4]]){n.beginPath();for(let h=0;h<10;h++){let u=h/10*At-Math.PI/2,d=h%2?l*.4:l;n.lineTo(o+Math.cos(u)*d,c+Math.sin(u)*d)}n.fill()}n.restore()}}n.save(),n.globalAlpha=Ot(i.frame,.6,1)*.7,n.fillStyle=vi;for(let[a,o,c]of[[640,230,10],[668,270,6],[612,820,8],[150,850,6]]){n.beginPath();for(let l=0;l<10;l++){let h=l/10*At-Math.PI/2,u=l%2?c*.4:c;n.lineTo(a+Math.cos(h)*u,o+Math.sin(h)*u)}n.fill()}return n.restore(),t}function Nm(i){let e=[],t=(s,r,a,o)=>e.push(Object.assign({d:s,fill:r,len:a},o||{})),n=(s,r,a,o,c=0)=>{let l=new Path2D;return l.ellipse(s,r,a,o,c,0,At),l};if(i==="R"){let s="#5cb0ff",r="#3a86d8";{let a=new Path2D;a.moveTo(-20,-40),a.quadraticCurveTo(-58,-46,-60,-72),a.quadraticCurveTo(-46,-58,-22,-58),t(a,r,120)}for(let a of[-1,1]){let o=new Path2D;o.ellipse(a*17,-6,17,10,0,0,At),t(o,r,90,{claws:a})}{let a=new Path2D;a.moveTo(-31,-8),a.quadraticCurveTo(-36,-60,-26,-92),a.lineTo(26,-92),a.quadraticCurveTo(36,-60,31,-8),a.closePath(),t(a,s,260)}t(n(0,-48,19,26),"#9cccff",150);for(let a of[-1,1]){let o=new Path2D;o.moveTo(a*24,-86),o.quadraticCurveTo(a*46,-70,a*44,-46),o.quadraticCurveTo(a*40,-40,a*34,-46),o.quadraticCurveTo(a*34,-64,a*22,-72),o.closePath(),t(o,s,130)}t(n(0,-58,20,20),"#ffd76e",126,{letter:"R"});{let a=new Path2D;a.arc(0,-124,44,0,At),t(a,s,276)}for(let a of[-1,1]){let o=new Path2D;o.moveTo(a*26,-158),o.quadraticCurveTo(a*40,-184,a*34,-194),o.quadraticCurveTo(a*28,-176,a*16,-164),o.closePath(),t(o,"#f3e6c8",90)}t(n(0,-170,18,15),"#ffffff",106,{eye:1}),t(n(0,-118,27,26),"#ffd9b8",168,{face:"R"})}else{let s="#fbf4ff",r="#e4d2ff",a="#ff8fc7";for(let[o,c]of[["#ff8fc7",0],["#b48cff",1],["#7ac8ff",2]].map(([l,h])=>[h,l])){let l=new Path2D,h=o*7;l.moveTo(22,-46-h),l.quadraticCurveTo(64,-40-h,60,-10-h*.6),l.quadraticCurveTo(52,-28-h,24,-32-h),l.closePath(),t(l,c,120)}for(let o of[-1,1]){let c=new Path2D;c.moveTo(o*6,-2),c.quadraticCurveTo(o*6,-18,o*18,-18),c.quadraticCurveTo(o*30,-18,o*30,-2),c.closePath(),t(c,"#c9a6e8",70)}{let o=new Path2D;o.moveTo(-30,-14),o.bezierCurveTo(-50,-40,-44,-98,-26,-116),o.lineTo(26,-116),o.bezierCurveTo(44,-98,50,-40,30,-14),o.closePath(),t(o,s,300,{stars:1})}t(n(0,-62,20,32),"#ffe4f2",170);for(let o of[-1,1]){let c=new Path2D;c.moveTo(o*28,-110),c.quadraticCurveTo(o*50,-100,o*54,-66),c.quadraticCurveTo(o*50,-56,o*40,-62),c.quadraticCurveTo(o*38,-86,o*26,-94),c.closePath(),t(c,s,150)}for(let o of[-1,1])t(n(o*48,-61,7,5),"#c9a6e8",40);{let o=new Path2D;o.moveTo(0,-52),o.bezierCurveTo(-32,-74,-26,-102,0,-88),o.bezierCurveTo(26,-102,32,-74,0,-52),t(o,"#e0408a",140,{letter:"A"})}for(let[o,c]of[[0,"#ff8fc7"],[1,"#ffd36e"],[2,"#b48cff"],[3,"#7ac8ff"]]){let l=new Path2D,h=-2.5+o*.32;l.moveTo(Math.cos(h)*46,-154+Math.sin(h)*46),l.quadraticCurveTo(-58-o*4,-150+o*12,-48-o*2,-110+o*10),l.quadraticCurveTo(-40,-136+o*10,Math.cos(h+.3)*40,-154+Math.sin(h+.3)*40),l.closePath(),t(l,c,150)}for(let o of[-1,1]){let c=new Path2D;c.moveTo(o*20,-186),c.lineTo(o*34,-214),c.lineTo(o*38,-178),c.closePath(),t(c,s,100,{inner:o})}{let o=new Path2D;o.arc(0,-154,46,0,At),t(o,s,290)}for(let[o,c]of[[0,"#ff8fc7"],[1,"#ffd36e"],[2,"#b48cff"],[3,"#7ac8ff"]]){let l=-2.05-o*.3,h=l-.34,u=33,d=49,f=new Path2D;f.moveTo(Math.cos(l)*u,-154+Math.sin(l)*u),f.quadraticCurveTo(Math.cos(l-.1)*(d+6),-154+Math.sin(l-.1)*(d+6),Math.cos(h)*(d+2),-154+Math.sin(h)*(d+2)),f.quadraticCurveTo(Math.cos(h+.1)*(u+4),-154+Math.sin(h+.1)*(u+4),Math.cos(l)*u,-154+Math.sin(l)*u),f.closePath(),t(f,c,70)}{let o=new Path2D;o.moveTo(-10,-194),o.lineTo(0,-246),o.lineTo(10,-194),o.closePath(),t(o,"#f3c94a",110,{horn:1})}t(n(0,-148,28,27),"#ffd9b8",174,{face:"A"})}return e}function cu(i,e,t,n,s,r,a,o){let c=Nm(e),l=c.length;if(i.save(),i.translate(t,n),i.scale(s,s),i.fillStyle="rgba(0,0,0,.22)",i.beginPath(),i.ellipse(0,2,42,7,0,0,At),i.fill(),c.forEach((h,u)=>{let d=a;if(d>0){if(i.save(),i.globalAlpha=d,i.fillStyle=h.fill,i.fill(h.d),h.stars){i.fillStyle="#ffcbe7";for(let[m,g]of[[-18,-40],[16,-100],[-14,-96],[20,-30]]){i.beginPath();for(let x=0;x<10;x++){let p=x/10*At-Math.PI/2,y=x%2?2:5;i.lineTo(m+Math.cos(p)*y,g+Math.sin(p)*y)}i.fill()}}if(h.inner&&(i.fillStyle="#ffb3d9",i.beginPath(),i.moveTo(h.inner*24,-188),i.lineTo(h.inner*33,-206),i.lineTo(h.inner*34,-184),i.fill()),h.horn){i.strokeStyle="#b8861c",i.lineWidth=1.6;for(let m=0;m<4;m++)i.beginPath(),i.moveTo(-8+m*1.5,-202-m*11),i.lineTo(8-m*1.5,-198-m*11-4),i.stroke();i.fillStyle="rgba(255,255,255,.6)",i.fillRect(-3,-236,2,34)}i.restore()}let f=Oo(r*l-u*.75,0,1);if(Qn(i,h.d,f,h.len,"#2a1a3a",2.6),h.claws&&a>.5){i.save(),i.strokeStyle="#ffffff",i.lineWidth=2;for(let m=-1;m<=1;m++)i.beginPath(),i.moveTo(h.claws*17+m*7,-2),i.lineTo(h.claws*17+m*7,4),i.stroke();i.restore()}if(h.letter&&f>=1){i.save(),i.globalAlpha=a,i.font=`700 ${h.letter==="R"?24:26}px ${Is}`,i.textAlign="center",i.textBaseline="middle";let m=h.letter==="R"?-57:-77;i.lineWidth=4,i.strokeStyle=h.letter==="R"?"#fff3c8":"#6a0f3a",i.strokeText(h.letter,0,m),i.fillStyle=h.letter==="R"?"#173f8f":"#ffffff",i.fillText(h.letter,0,m),i.restore()}if(h.eye&&f>=1){let m=Math.sin(o*.8)*5,g=-170+Math.cos(o*1.1)*2;i.save(),i.globalAlpha=Math.max(.35,a),i.fillStyle="#3a7ae0",i.beginPath(),i.arc(m,g,9,0,At),i.fill(),i.fillStyle="#10122a",i.beginPath(),i.arc(m,g,4.5,0,At),i.fill(),i.fillStyle="#fff",i.beginPath(),i.arc(m-3,g-3,2.5,0,At),i.fill(),i.strokeStyle="#2a1a3a",i.lineWidth=2.6,i.beginPath(),i.ellipse(0,-170,18,15,0,Math.PI*1.1,Math.PI*1.9),i.stroke(),i.restore()}h.face&&f>=1&&Om(i,h.face,a,o)}),e==="R"&&r>=1){i.save(),i.globalAlpha=Math.max(.4,a),i.strokeStyle="#7a1f3a",i.lineWidth=4,i.beginPath(),i.arc(0,-118,28.5,Math.PI*1.1,Math.PI*1.9),i.stroke(),i.fillStyle="#ffffff",i.strokeStyle="#2a1a3a",i.lineWidth=1.6;for(let h=0;h<7;h++){let u=Math.PI*(1.12+h*.127),d=Math.cos(u)*28,f=-118+Math.sin(u)*27;i.beginPath(),i.moveTo(d-4,f),i.lineTo(d+Math.cos(u+Math.PI)*9,f+9),i.lineTo(d+4,f),i.closePath(),i.fill(),i.stroke()}i.restore()}i.restore()}function Om(i,e,t,n){let s=e==="R"?-118:-148,r=n%3.7<.12?.15:1;i.save(),i.globalAlpha=Math.max(t,.3),i.fillStyle="#7a4a24",i.beginPath(),e==="R"?(i.moveTo(-24,s-10),i.quadraticCurveTo(-10,s-30,2,s-20),i.quadraticCurveTo(12,s-32,24,s-10),i.quadraticCurveTo(8,s-18,0,s-12),i.quadraticCurveTo(-10,s-18,-24,s-10)):(i.moveTo(-26,s+18),i.quadraticCurveTo(-32,s-24,0,s-26),i.quadraticCurveTo(32,s-24,26,s+18),i.quadraticCurveTo(24,s-2,20,s-8),i.bezierCurveTo(10,s-16,-10,s-16,-20,s-8),i.quadraticCurveTo(-24,s-2,-26,s+18)),i.fill();for(let a of[-1,1])i.fillStyle="#1c1028",i.beginPath(),i.ellipse(a*9,s+2,3.6,4.6*r,0,0,At),i.fill(),i.fillStyle="#fff",i.fillRect(a*9-1.6,s-1.2,1.6,1.6),e==="A"&&(i.strokeStyle="#5a3418",i.lineWidth=1.6,i.lineCap="round",i.beginPath(),i.arc(a*9,s-1,6,Math.PI*1.2,Math.PI*1.8),i.stroke()),i.fillStyle="rgba(255,120,140,.45)",i.beginPath(),i.ellipse(a*16,s+10,5,3,0,0,At),i.fill();i.strokeStyle="#7a2a2a",i.lineWidth=2,i.lineCap="round",i.beginPath(),i.arc(0,s+9,6,.2,Math.PI-.2),i.stroke(),i.restore()}var oc={};function Bm(i,e){if(oc.c)return oc.c;let[t,n]=cc(i,e),s=Bo(12),r=n.createLinearGradient(0,0,0,e);r.addColorStop(0,"#141038"),r.addColorStop(.62,"#3a2a78"),r.addColorStop(1,"#5a3a8a"),n.fillStyle=r,n.fillRect(0,0,i,e);for(let a=0;a<26;a++){let o=s()*i,c=s()*e*.6,l=60+s()*90,h=n.createRadialGradient(o,c,0,o,c,l);h.addColorStop(0,`rgba(${s()<.5?"120,90,200":"70,60,150"},.25)`),h.addColorStop(1,"rgba(0,0,0,0)"),n.fillStyle=h,n.fillRect(o-l,c-l,l*2,l*2)}for(let a=0;a<80;a++){n.fillStyle=`rgba(255,248,220,${.3+s()*.7})`;let o=s()<.12?3:1.6;n.fillRect(s()*i,s()*e*.62,o,o)}{let a=i*.76,o=132,c=n.createRadialGradient(a,o,40,a,o,130);c.addColorStop(0,"rgba(255,240,190,.38)"),c.addColorStop(1,"rgba(255,240,190,0)"),n.fillStyle=c,n.fillRect(a-130,o-130,260,260)}n.fillStyle="#fff3c8",n.beginPath(),n.arc(i*.76,132,50,0,At),n.fill(),n.fillStyle="rgba(230,214,160,.55)",n.beginPath(),n.arc(i*.76+14,122,9,0,At),n.moveTo(i*.76-6,144),n.arc(i*.76-12,144,6,0,At),n.fill(),n.fillStyle="#1c2a3a",n.beginPath(),n.moveTo(0,e-140),n.quadraticCurveTo(i*.28,e-230,i*.56,e-150),n.quadraticCurveTo(i*.8,e-200,i,e-150),n.lineTo(i,e),n.lineTo(0,e),n.fill(),n.fillStyle="#243f2c",n.beginPath(),n.moveTo(0,e-62),n.quadraticCurveTo(i/2,e-140,i,e-62),n.lineTo(i,e),n.lineTo(0,e),n.fill();for(let a=0;a<1500;a++)n.fillStyle=`rgba(255,255,255,${s()*.04})`,n.fillRect(s()*i,s()*e,2,2);return oc.c=t}function ko(i,e,t){let[n,s]=yi("right",Xe,en);s.drawImage(uu(1),0,0),fu(s,i.frame,2);let r=92,a=108,o=Xe-92,c=792,l=o-r,h=c-a,u=new Path2D;if(u.roundRect?u.roundRect(r,a,l,h,16):u.rect(r,a,l,h),i.sky>0){let[d,f]=yi("pic",l,h);if(f.drawImage(Bm(l,h),0,0),i.tit>0&&e){let[m,g]=yi("wiz",l,h);try{e(g,l/2+6,h-70,2.15,t,"cosmos")}catch{}let x=Ot(i.tit,0,.45),p=Ot(i.tit,.3,1);if(x>0){let[y,S]=yi("wizg",l,h);S.filter="grayscale(1) brightness(1.8) contrast(.6)",S.drawImage(m,0,0),S.filter="none",f.save(),f.globalAlpha=.55,f.drawImage(No(y,Fo(l,h,x,7,40,80),"k1"),0,0),f.restore()}p>0&&f.drawImage(No(m,Fo(l,h,p,9,50,70),"k2"),0,0)}i.kidsLine>0&&(cu(f,"A",l*.19,h-40,1.38,i.kidsLine,i.kidsColor,t),cu(f,"R",l*.83,h-38,1.12,Ot(i.kidsLine,.15,1),Ot(i.kidsColor,.1,1),t+1)),s.save(),s.clip(u),s.drawImage(No(d,Fo(l,h,i.sky,3,60,110),"k3"),r,a),s.restore()}if(Qn(s,u,i.box,2*(l+h),"#3a2410",4.5),Qn(s,u,Ot(i.box,.4,1),2*(l+h),lc,1.6),i.caption>0){s.save(),s.font=`italic 40px ${Is}`,s.textAlign="left";let d="Tit et ses deux petits cousins",f=s.measureText(d).width,m=Xe/2-f/2;s.beginPath(),s.rect(m-4,818,f*i.caption+6,60),s.clip(),s.fillStyle=Kn,s.fillText(d,m,858),s.restore(),i.caption<1&&du(s,m+f*i.caption,844,t,1)}return n}var Vt=Math.PI*2,Ds=(i,e,t)=>Math.min(t,Math.max(e,i)),zm=i=>i*i*(3-2*i),jn=(i,e,t)=>zm(Ds((i-e)/(t-e),0,1)),Un=(i,e,t)=>i+(e-i)*t;function Vo(i){let e=i;return()=>(e=e*16807%2147483647,(e-1)/2147483646)}function ln(i,e){let t=document.createElement("canvas");return t.width=i,t.height=e,[t,t.getContext("2d")]}function tn(i,e,t=!0){let n=new ar(i);return t&&(n.colorSpace=$t),n.anisotropy=4,e&&(n.wrapS=n.wrapT=fs,n.repeat.set(e[0],e[1])),n}function uc(i,e){let t=i.width,n=i.height,[s,r]=ln(t,n),a=i.getContext("2d").getImageData(0,0,t,n).data,o=r.createImageData(t,n),c=(l,h)=>a[((h+n)%n*t+(l+t)%t)*4]/255;for(let l=0;l<n;l++)for(let h=0;h<t;h++){let u=(c(h+1,l)-c(h-1,l))*e,d=(c(h,l+1)-c(h,l-1))*e,f=Math.hypot(u,d,1),m=(l*t+h)*4;o.data[m]=(-u/f*.5+.5)*255,o.data[m+1]=(d/f*.5+.5)*255,o.data[m+2]=(1/f*.5+.5)*255,o.data[m+3]=255}return r.putImageData(o,0,0),s}function km(){let[t,n]=ln(2048,1024),[s,r]=ln(2048,1024),a=Vo(7),o=7,c=1024/o;r.fillStyle="#808080",r.fillRect(0,0,2048,1024);for(let l=0;l<o;l++){let h=l*c,u=46+a()*16;n.fillStyle=`rgb(${u+26},${u+6},${u-14})`,n.fillRect(0,h,2048,c);for(let d=0;d<70;d++){let f=h+a()*c,m=1.5+a()*4,g=a()*9,x=a()<.6;n.strokeStyle=x?`rgba(14,6,2,${.12+a()*.25})`:`rgba(150,96,52,${.06+a()*.12})`,r.strokeStyle=x?"rgba(40,40,40,.35)":"rgba(190,190,190,.2)",n.lineWidth=r.lineWidth=.6+a()*2;for(let p of[n,r]){p.beginPath(),p.moveTo(0,f);for(let y=0;y<=2048;y+=32)p.lineTo(y,f+Math.sin(y*.006+g)*m+Math.sin(y*.031+g)*.7);p.stroke()}}if(a()<.7){let d=150+a()*1748,f=h+c*(.3+a()*.4);for(let[m,g]of[[n,0],[r,1]]){let x=m.createRadialGradient(d,f,2,d,f,40);x.addColorStop(0,g?"rgba(30,30,30,.9)":"rgba(16,6,0,.9)"),x.addColorStop(1,"rgba(0,0,0,0)"),m.fillStyle=x,m.beginPath(),m.ellipse(d,f,70,22,0,0,Vt),m.fill()}}n.fillStyle="rgba(6,2,0,.95)",n.fillRect(0,h,2048,3),r.fillStyle="#202020",r.fillRect(0,h,2048,3);for(let d=0;d<6;d++){let f=(d+.5)*2048/6+(a()-.5)*60;n.fillStyle="#b08a3c",n.beginPath(),n.arc(f,h+10,3.2,0,Vt),n.fill(),n.fillStyle="rgba(255,240,180,.5)",n.beginPath(),n.arc(f-1,h+9,1.2,0,Vt),n.fill()}}for(let l=0;l<9;l++){let h=a()*2048,u=a()*1024,d=20+a()*40;n.strokeStyle=`rgba(${a()<.3?"90,40,120":"20,8,2"},${.18+a()*.2})`,n.lineWidth=2+a()*3,n.beginPath(),n.arc(h,u,d,0,Vt),n.stroke()}{let l=n.createRadialGradient(1597.44,307.2,0,1597.44,307.2,90);l.addColorStop(0,"rgba(0,0,0,.55)"),l.addColorStop(1,"rgba(0,0,0,0)"),n.fillStyle=l,n.fillRect(0,0,2048,1024)}return{map:tn(t),normalMap:tn(uc(s,2.4),null,!1)}}function mu(i,e){let[t,n]=ln(256,256),s=Vo(e);n.fillStyle="#808080",n.fillRect(0,0,256,256);for(let o=0;o<5e3;o++){let c=s()*256,l=s()*256,h=1+s()*2.4,u=n.createRadialGradient(c,l,0,c,l,h);u.addColorStop(0,"rgba(40,40,40,.5)"),u.addColorStop(1,"rgba(40,40,40,0)"),n.fillStyle=u,n.fillRect(c-h,l-h,h*2,h*2)}let[r,a]=ln(256,256);return a.fillStyle=i,a.fillRect(0,0,256,256),a.globalAlpha=.45,a.drawImage(t,0,0),a.globalAlpha=1,{c:r,n:uc(t,2)}}function dc(i,e,t,n,s,r,a=0){i.save(),i.translate(e,t),i.strokeStyle=s,i.fillStyle=s,i.lineCap="round",i.lineWidth=r*1.4,i.beginPath(),i.arc(0,0,n,0,Vt),i.stroke(),i.lineWidth=r*.7,i.beginPath(),i.arc(0,0,n*.9,0,Vt),i.stroke(),i.beginPath(),i.arc(0,0,n*.56,0,Vt),i.stroke();let o="\u16A0\u16A2\u16A6\u16A8\u16B1\u16B2\u16B7\u16B9\u16BA\u16BE\u16C1\u16C3\u16C7\u16C8\u16C9\u16CA\u16CF\u16D2\u16D6\u16D7\u16DA\u16DC\u16DE\u16DF";i.font=`${Math.round(n*.085)}px serif`,i.textAlign="center",i.textBaseline="middle";for(let c=0;c<24;c++){let l=c/24*Vt+a;i.save(),i.rotate(l),i.fillText(o[c],0,-n*.95+n*0),i.restore()}i.lineWidth=r,i.beginPath();for(let c=0;c<=7;c++){let l=-Math.PI/2+c*3%7/7*Vt,h=Math.cos(l)*n*.88,u=Math.sin(l)*n*.88;c?i.lineTo(h,u):i.moveTo(h,u)}i.stroke();for(let c=0;c<7;c++){let l=-Math.PI/2+c/7*Vt;i.beginPath(),i.arc(Math.cos(l)*n*.88,Math.sin(l)*n*.88,n*.05,0,Vt),i.stroke()}i.lineWidth=r*.6,i.beginPath(),i.arc(0,0,n*.2,0,Vt),i.stroke(),i.beginPath(),i.moveTo(0,-n*.14),i.lineTo(n*.04,0),i.lineTo(0,n*.14),i.lineTo(-n*.04,0),i.closePath(),i.fill(),i.restore()}function Vm(){let t=mu("#2a2160",21),[n,s]=ln(768,1024),r=s.createPattern(t.c,"repeat");s.fillStyle=r,s.fillRect(0,0,768,1024);let a=s.createRadialGradient(768/2,1024/2,100,768/2,1024/2,700);a.addColorStop(0,"rgba(120,90,200,.18)"),a.addColorStop(1,"rgba(0,0,0,.45)"),s.fillStyle=a,s.fillRect(0,0,768,1024);let o=s.createLinearGradient(0,0,768,1024);o.addColorStop(0,"#fff0b0"),o.addColorStop(.35,"#d8a83a"),o.addColorStop(.6,"#8a6418"),o.addColorStop(1,"#f0cf6a"),s.strokeStyle=o,s.lineWidth=7,s.strokeRect(40,40,688,944),s.lineWidth=2.5,s.strokeRect(58,58,652,908);for(let[u,d,f,m]of[[58,58,1,1],[710,58,-1,1],[58,966,1,-1],[710,966,-1,-1]])s.save(),s.translate(u,d),s.scale(f,m),s.lineWidth=3,s.beginPath(),s.moveTo(0,70),s.quadraticCurveTo(10,10,70,0),s.stroke(),s.beginPath(),s.arc(28,28,9,0,Vt),s.stroke(),s.restore();dc(s,768/2,1024*.47,250,o,6),s.fillStyle=o,s.textAlign="center",s.font='italic 700 64px Georgia, "Times New Roman", serif',s.fillText("Scribble Wizards",768/2,1024*.86);let c=uc(n,0),[l,h]=ln(768,1024);return h.fillStyle=h.createPattern(t.n,"repeat"),h.fillRect(0,0,768,1024),{map:tn(n),normalMap:tn(l,null,!1),_unused:c}}var hc={};function pu(i,e,t){let n=i+"x"+e+":"+t;hc[n]||(hc[n]=Gm(i,e,t));let[s,r]=ln(i,e);return r.drawImage(hc[n],0,0),[s,r]}function Gm(i,e,t){let[n,s]=ln(i,e),r=Vo(t);s.fillStyle="#efe0bd",s.fillRect(0,0,i,e);for(let o=0;o<2600;o++)s.fillStyle=`rgba(${r()<.5?"120,90,40":"255,250,230"},${r()*.07})`,s.fillRect(r()*i,r()*e,2+r()*5,1+r()*3);let a=s.createRadialGradient(i/2,e/2,Math.min(i,e)*.3,i/2,e/2,Math.max(i,e)*.75);return a.addColorStop(0,"rgba(0,0,0,0)"),a.addColorStop(1,"rgba(110,70,20,.38)"),s.fillStyle=a,s.fillRect(0,0,i,e),n}function Ls(i){let[e,t]=ln(128,128),n=t.createRadialGradient(64,64,0,64,64,64);return n.addColorStop(0,`rgba(${i},1)`),n.addColorStop(.3,`rgba(${i},.45)`),n.addColorStop(1,`rgba(${i},0)`),t.fillStyle=n,t.fillRect(0,0,128,128),tn(e)}function Hm(i){let[e,t]=ln(1024,1024);return dc(t,512,512,470,"#ffffff",9,i),tn(e)}function bi(i,e=40){return new ur(i.map(([t,n])=>new Fe(t,n)),e)}function Wm(){return new jt({uniforms:{uTime:{value:0}},transparent:!0,depthWrite:!1,blending:bn,side:Wt,vertexShader:`uniform float uTime; varying float vH; varying vec3 vN; varying vec3 vV;
      void main(){ vH=clamp(position.y/0.4,0.,1.); vec3 p=position; p.x+=sin(uTime*13.+position.y*22.)*0.016*vH; p.z+=cos(uTime*11.+position.y*19.)*0.016*vH;
      vec4 mv=modelViewMatrix*vec4(p,1.); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,fragmentShader:`varying float vH; varying vec3 vN; varying vec3 vV;
      void main(){ float e=pow(abs(dot(normalize(vN),normalize(vV))),1.3); vec3 col=mix(vec3(1.,.86,.42),vec3(1.,.42,.04),smoothstep(0.,.85,vH));
      col=mix(vec3(.35,.55,1.),col,smoothstep(0.,.14,vH)); float a=e*(1.-smoothstep(.55,1.,vH))*1.15; gl_FragColor=vec4(col*(.75+e*1.1),a); }`})}function Xm(i={}){return new Promise(e=>qm(i,e))}function qm(i,e){let t=!!i.low,n=document.body,s=document.createElement("style");s.textContent=`
  #swintro{position:fixed;inset:0;z-index:10000;background:#05030a;overflow:hidden;opacity:1;transition:opacity .9s}
  #swintro canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
  #swintro .vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 48%,rgba(0,0,0,0) 45%,rgba(0,0,0,.65) 100%)}
  #swintro .band{position:absolute;left:0;right:0;bottom:0;height:30%;pointer-events:none;background:linear-gradient(rgba(5,3,10,0),rgba(5,3,10,.78));opacity:0;transition:opacity .8s}
  #swintro .fade{position:absolute;inset:0;pointer-events:none;background:#05030a;opacity:1;transition:opacity 1.6s}
  #swintro .sub{transition:opacity .4s;position:absolute;left:50%;bottom:4.5%;transform:translateX(-50%);width:min(92vw,900px);text-align:center;font:italic 400 clamp(22px,3.4vw,42px)/1.35 "SW Fell",Georgia,serif;color:#f6ecd0;text-shadow:0 2px 8px #000,0 0 22px rgba(120,80,200,.5);pointer-events:none}
  #swintro .sub span{opacity:.0;transition:opacity .35s}
  #swintro .sub span.on{opacity:1}
  #swintro .skip{position:absolute;right:max(14px,2vw);bottom:max(14px,2vw);font:italic 400 19px "SW Fell",Georgia,serif;color:#e8dcff;background:rgba(20,10,40,.6);border:1px solid rgba(200,170,255,.45);border-radius:999px;padding:10px 18px;cursor:pointer}
  #swintro .skip:hover,#swintro .skip:focus-visible{background:rgba(60,30,110,.8);outline:2px solid #d9a6ff}
  #swintro .gate{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:28px;background:radial-gradient(ellipse at 50% 55%,rgba(40,20,70,.35),rgba(5,3,10,.86));transition:opacity .8s}
  #swintro .gate h1{margin:0;font:italic 700 clamp(38px,7vw,86px) Georgia,serif;color:#f3d36c;text-shadow:0 3px 0 #5a3a0a,0 0 30px rgba(243,211,108,.45)}
  #swintro .gate button{font:800 clamp(18px,2.4vw,26px) Nunito,sans-serif;color:#1a0d30;background:linear-gradient(#ffe9a6,#e0b54a);border:0;border-radius:999px;padding:16px 34px;cursor:pointer;box-shadow:0 6px 0 #8a6418,0 10px 30px rgba(0,0,0,.5)}
  #swintro .gate button:focus-visible{outline:3px solid #fff}
  #swintro .gate small{color:#bfb2df;font:600 15px Nunito,sans-serif}`;let r=document.createElement("div");r.id="swintro",r.setAttribute("role","dialog"),r.setAttribute("aria-label","Introduction");let a=document.createElement("div");a.className="band";let o=document.createElement("canvas"),c=document.createElement("div"),l=document.createElement("div"),h=document.createElement("div"),u=document.createElement("button");c.className="vig",l.className="fade",h.className="sub",h.setAttribute("aria-live","polite"),u.className="skip",u.type="button",u.textContent="Passer \u23ED",r.append(o,c,a,l,h,u),n.append(s,r);let d;try{d=new Po({canvas:o,antialias:!t,powerPreference:"high-performance"})}catch{r.remove(),s.remove(),e("nogl");return}let f=t?1:1.5;d.setPixelRatio(Math.min(window.devicePixelRatio||1,f)),d.shadowMap.enabled=!t,d.shadowMap.type=La,d.toneMapping=Va,d.toneMappingExposure=1.1;let m=new Pi;m.background=new Ze(328458);let g=new As(d);m.environment=g.fromScene(new Uo,.04).texture,m.environmentIntensity=.22;let x=new zt(34,1,.1,80),p=[],y=W=>(p.push(W),W);m.add(new xr(9081032,1707528,.28));let S=new _r(10335487,.95);S.position.set(6,12,-5),S.castShadow=!t,S.shadow.mapSize.set(1024,1024),Object.assign(S.shadow.camera,{left:-9,right:9,top:7,bottom:-7,near:2,far:30}),S.shadow.bias=-8e-4,m.add(S);let E=km();y(E.map),y(E.normalMap);let A=new Ne(new Jt(30,.6,30),new bt({map:E.map,normalMap:E.normalMap,roughness:.78,metalness:0,color:11049103}));A.position.y=-.3,A.receiveShadow=!0,m.add(A);let T=y(Hm(0)),C=new Ne(new an(7.6,7.6),new bt({map:T,color:13211194,metalness:.9,roughness:.35,transparent:!0,alphaTest:.25}));C.material.map=null,C.material.alphaMap=T,C.rotation.x=-Math.PI/2,C.position.y=.004,C.receiveShadow=!0,m.add(C);let D=new Ne(new an(7.6,7.6),new Yn({alphaMap:T,color:10779647,transparent:!0,opacity:0,depthWrite:!1,toneMapped:!1}));D.rotation.x=-Math.PI/2,D.position.y=.012,m.add(D);let b=new Ne(new an(10,10),new Yn({map:y(Ls("120,70,255")),transparent:!0,opacity:0,blending:bn,depthWrite:!1,toneMapped:!1}));b.rotation.x=-Math.PI/2,b.position.y=.02,m.add(b);let _=3,R=4,F=.24,z=.07,G=Vm();y(G.map),y(G.normalMap);let $=mu("#241c54",22),X=new bt({map:G.map,normalMap:G.normalMap,normalScale:new Fe(.6,.6),roughness:.62,metalness:.05}),re=new bt({map:y(tn($.c,[3,3])),normalMap:y(tn($.n,[3,3],!1)),roughness:.66}),[H,ae]=ln(64,256);ae.fillStyle="#e8d7b0",ae.fillRect(0,0,64,256);for(let W=0;W<256;W+=3)ae.fillStyle=`rgba(120,90,40,${.15+W%7*.03})`,ae.fillRect(0,W,64,1);let oe=new bt({map:y(tn(H)),color:16046218,metalness:.45,roughness:.42}),Oe=new bt({color:14198842,metalness:1,roughness:.28}),qe=new Pt;qe.position.set(-_/2,0,.2),m.add(qe);let st=new Pt;qe.add(st);let ut=new Ne(new Cr(_+.12,z,R+.16,3,.03),re);ut.position.set(_/2,z/2,0),st.add(ut);let dt=new Ne(new Jt(_-.06,F,R-.08),[oe,oe,oe,oe,oe,oe]);dt.position.set(_/2-.01,z+F/2,0),st.add(dt);let Y=z+F,K=new Pt;K.position.y=Y,qe.add(K);let ye=new Ne(new Cr(_+.12,z,R+.16,3,.03),[re,re,X,re,re,re]);ye.position.set(_/2,F+z/2,0),K.add(ye);let We=new Ne(new Jt(_-.06,F,R-.08),oe);We.position.set(_/2-.01,F/2,0),K.add(We);let Ee=new Ne(new Ui(F+z,F+z,R+.16,20,1,!1,Math.PI,Math.PI),re);Ee.rotation.x=Math.PI/2,Ee.position.set(0,z+F,0),qe.add(Ee);let Qe=[];for(let W of[-1,1]){let Q=new Ne(new Jt(.3,z+.012,.3),Oe);Q.position.set(_+.06-.15,ye.position.y+.002,W*(R/2+.08-.15)),K.add(Q),Qe.push(Q)}let Ct=(W,Q)=>{let Z=new an(W,R-.14,24,1),xe=Z.attributes.position;for(let te=0;te<xe.count;te++){let Re=xe.getX(te),ge=(Re+W/2)/W,Ue=Q?ge:1-ge;xe.setZ(te,.09*Math.pow(Ue,3))}return Z.computeVertexNormals(),Z},Je={frame:0,cap:0,rows:0,quill:0,box:0,sky:0,tit:0,kidsLine:0,kidsColor:0,caption:0},vt=W=>{let Q=document.createElement("canvas");return Q.width=W.width,Q.height=W.height,Q.getContext("2d").drawImage(W,0,0),Q},[I]=[vt(zo(Je,0))],Ye=y(tn(I));Ye.center.set(.5,.5),Ye.rotation=Math.PI;let[je]=[vt(ko(Je,null,0))],ct=y(tn(je)),Se=new di({map:Ye,color:16181974,emissive:16773852,emissiveMap:Ye,emissiveIntensity:.42}),Mt=new di({map:ct,color:16181974,emissive:16773852,emissiveMap:ct,emissiveIntensity:.42}),Ae=new Ne(Ct(_-.08,!1),Mt);Ae.rotation.x=-Math.PI/2,Ae.position.set(_/2-.02,z+F+.002,0),Ae.receiveShadow=!0,st.add(Ae);let Ge=new Ne(Ct(_-.08,!0),Se);Ge.rotation.set(Math.PI/2,0,0),Ge.position.set(_/2-.02,-.002,0),K.add(Ge);let w=[],[v]=pu(384,512,9),B=new Yn({map:y(tn(v)),color:13483422,side:Wt});for(let W=0;W<6;W++){let Q=new an(_-.1,R-.16,20,1),Z=new Ne(Q,B),xe=new Pt;Z.rotation.x=-Math.PI/2,Z.position.x=(_-.1)/2,xe.add(Z),xe.position.set(0,z+F+.01+W*.002,0),xe.visible=!1,qe.add(xe),w.push({piv:xe,g:Q,base:Q.attributes.position.array.slice()})}{let W=z+F+.012,Q=new hr([[.14,W,-R/2+.3],[.14,W,R/2-.1],[.16,W-.06,R/2+.06],[.2,.1,R/2+.2],[.28,.012,R/2+.42],[.46,.012,R/2+1.05]].map(ie=>new L(...ie))),Z=48,xe=.17,te=[],Re=[];Q.getSpacedPoints(Z).forEach((ie,ce)=>{let Et=ce===Z?.1:0;te.push(ie.x-xe/2,ie.y,ie.z,ie.x,ie.y,ie.z-Et,ie.x+xe/2,ie.y,ie.z)});for(let ie=0;ie<Z;ie++){let ce=ie*3;Re.push(ce,ce+3,ce+1,ce+1,ce+3,ce+4,ce+1,ce+4,ce+2,ce+2,ce+4,ce+5)}let Ue=new wt;Ue.setAttribute("position",new lt(te,3)),Ue.setIndex(Re),Ue.computeVertexNormals();let it=new Ne(Ue,new bt({color:6957776,roughness:.32,metalness:.15,side:Wt}));it.castShadow=!t,st.add(it)}qe.traverse(W=>{W.isMesh&&(W.castShadow=!t,W.receiveShadow=!0)});let q=new mi(13213951,0,7,2);q.position.set(0,1.6,.2),m.add(q);let j=new bt({color:14216447,transparent:!0,opacity:.22,roughness:.04,metalness:.1,depthWrite:!1,side:Wt}),V=new bt({color:12618290,metalness:1,roughness:.32}),Ce=new bt({color:9069632,roughness:.95}),de=new bt({color:15261904,roughness:.55,emissive:2759176,emissiveIntensity:.4}),Le=new bt({color:7828334,roughness:.92}),Te=[],ee=[],le=[],ze=[],Be=Wm(),_e=y(Ls("255,170,70"));function Ve(W,Q,Z,xe=1){let te=new Pt;te.position.set(W,0,Q),te.scale.setScalar(xe),m.add(te),te.add(new Ne(bi([[0,0],[.5,0],[.54,.05],[.46,.1],[.14,.16],[.1,.26],[.2,.3],[.2,.34],[0,.34]]),V));let Re=new Ne(bi([[0,.34],[.17,.34],[.18,.34+Z*.6],[.17,.34+Z],[.12,.38+Z],[0,.36+Z]]),de);te.add(Re);let ge=new Ne(new ys(.03,Z*.35,4,8),de);ge.position.set(.16,.34+Z*.7,.04),te.add(ge);let Ue=new Ne(bi([[0,0],[.05,.05],[.065,.14],[.045,.26],[.018,.34],[0,.4]],16),Be);Ue.position.y=.4+Z,te.add(Ue),Te.push(Ue);let it=new mi(16751164,t?16:20,11,1.7);it.position.y=.6+Z,te.add(it),ee.push({L:it,base:it.intensity,ph:Math.random()*9});let ie=new Li(new hi({map:_e,color:16756832,transparent:!0,blending:bn,depthWrite:!1,opacity:.8}));return ie.position.y=.6+Z,ie.scale.set(1.3,1.3,1),te.add(ie),le.push(ie),te.traverse(ce=>{ce.isMesh&&ce!==Ue&&(ce.castShadow=!t,ce.receiveShadow=!0)}),te}function P(W,Q,Z,xe,te=1){let Re=new Pt;Re.position.set(W,0,Q),Re.scale.setScalar(te),m.add(Re);let ge=xe==="round"?[[0,.02],[.3,.05],[.5,.3],[.52,.5],[.42,.78],[.16,.95],[.13,1.4],[.16,1.45],[.15,1.5]]:[[0,.02],[.55,.03],[.56,.08],[.2,.95],[.15,1.25],[.18,1.3],[.17,1.34]],Ue=new Ne(bi(ge,32),j);Ue.renderOrder=3,Re.add(Ue);let it=xe==="round"?[[0,.04],[.28,.07],[.46,.3],[.48,.48],[0,.48]]:[[0,.04],[.5,.05],[.36,.42],[0,.42]],ie=new Ne(bi(it,32),new bt({color:Z,emissive:Z,emissiveIntensity:.9,roughness:.2,transparent:!0,opacity:.88}));ie.renderOrder=2,Re.add(ie);let ce=new Ne(new Ui(.15,.12,.18,16),Ce);ce.position.y=(xe==="round"?1.5:1.34)+.05,Re.add(ce);let Et=new Li(new hi({map:y(Ls(new Ze(Z).multiplyScalar(255).toArray().map(Math.round).join(","))),transparent:!0,blending:bn,depthWrite:!1,opacity:.55}));Et.position.y=.35,Et.scale.set(2.2,2.2,1),Re.add(Et),le.push(Et);let Ft=14,pn=new wt,mn=new Float32Array(Ft*3),Bt=[];for(let Lr=0;Lr<Ft;Lr++)Bt.push({r:Math.random()*.3,a:Math.random()*Vt,y:Math.random()*.4,v:.15+Math.random()*.25});pn.setAttribute("position",new Lt(mn,3));let $i=new Di(pn,new ui({color:16777215,size:.05,transparent:!0,opacity:.85,depthWrite:!1}));return Re.add($i),ze.push({geo:pn,arr:mn,sd:Bt,top:xe==="round"?.46:.4}),Ue.castShadow=!1,ie.castShadow=!t,ce.castShadow=!t,Re}function fe(W,Q){let Z=new Pt;Z.position.set(W,0,Q),m.add(Z);let xe=Vo(9);for(let Re=0;Re<6;Re++){let ge=.4+xe()*.7,Ue=new Ne(new dr(.16,0),new bt({color:Re%2?9431295:13999103,emissive:Re%2?2788016:6957728,emissiveIntensity:.6,roughness:.15,metalness:.2,flatShading:!0}));Ue.scale.set(1,ge/.16*.5,1),Ue.position.set((xe()-.5)*.5,ge*.4,(xe()-.5)*.5),Ue.rotation.set((xe()-.5)*.7,xe()*Vt,(xe()-.5)*.7),Ue.castShadow=!t,Z.add(Ue)}let te=new Li(new hi({map:y(Ls("150,220,255")),transparent:!0,blending:bn,depthWrite:!1,opacity:.4}));return te.position.y=.4,te.scale.set(1.8,1.8,1),Z.add(te),le.push(te),Z}function he(W,Q){let Z=new Pt;Z.position.set(W,0,Q),m.add(Z);let xe=new Ne(bi([[0,0],[.55,0],[.5,.08],[.12,.12],[.08,.5],[0,.5]]),V);Z.add(xe);let te=[];for(let ge=0;ge<3;ge++){let Ue=new Ne(new pr(.62-ge*.14,.025,8,48),V);Ue.position.y=1.15,Z.add(Ue),te.push(Ue)}let Re=new Ne(new fr(.12,20,16),new bt({color:16769162,emissive:16756800,emissiveIntensity:1.2}));return Re.position.y=1.15,Z.add(Re),Z.traverse(ge=>{ge.isMesh&&(ge.castShadow=!t)}),Z.userData.rings=te,Z}function ue(W,Q){let Z=new Pt;Z.position.set(W,0,Q),m.add(Z),Z.add(new Ne(bi([[0,0],[.5,0],[.62,.3],[.6,.55],[.5,.55],[.42,.3],[0,.2]]),Le));let xe=new Ne(new ys(.08,.8,4,10),Le);xe.position.set(.25,.6,.1),xe.rotation.z=-.8,Z.add(xe);let te=new Ne(new cr(.4,16),new bt({color:5933626,roughness:.8}));return te.rotation.x=-Math.PI/2,te.position.set(.1,.36,0),te.scale.set(.9,.5,1),Z.add(te),Z.traverse(Re=>{Re.isMesh&&(Re.castShadow=!t,Re.receiveShadow=!0)}),Z}function ne(W,Q,Z){let[xe,te]=pu(512,256,8);te.strokeStyle="rgba(58,36,16,.7)",te.lineWidth=2,dc(te,130,128,90,"rgba(58,36,16,.75)",2.5),te.fillStyle="rgba(58,36,16,.6)";for(let Ue=0;Ue<6;Ue++)te.fillRect(250,50+Ue*30,180+Ue%3*40,4);let Re=new Pt;Re.position.set(W,.02,Q),Re.rotation.y=Z,m.add(Re);let ge=new Ne(new an(2.6,1.3),new bt({map:y(tn(xe)),roughness:.9}));ge.rotation.x=-Math.PI/2,ge.receiveShadow=!0,Re.add(ge);for(let Ue of[-1.3,1.3]){let it=new Ne(new Ui(.11,.11,1.34,16),new bt({color:14468502,roughness:.85}));it.rotation.x=Math.PI/2,it.position.set(Ue,.1,0),it.castShadow=!t,Re.add(it)}return Re}function J(W,Q){let Z=new Pt;Z.position.set(W,0,Q),m.add(Z),Z.add(new Ne(bi([[0,0],[.3,0],[.34,.2],[.22,.38],[.12,.42],[0,.42]]),new bt({color:1314846,roughness:.15,metalness:.3})));let[xe,te]=ln(64,256),Re=te.createLinearGradient(0,0,64,0);Re.addColorStop(0,"rgba(250,245,255,0)"),Re.addColorStop(.2,"#f4eefc"),Re.addColorStop(.5,"#e7dcf5"),Re.addColorStop(.8,"#f4eefc"),Re.addColorStop(1,"rgba(250,245,255,0)"),te.fillStyle=Re,te.beginPath(),te.moveTo(32,0),te.quadraticCurveTo(70,120,34,256),te.lineTo(30,256),te.quadraticCurveTo(-6,120,32,0),te.fill(),te.strokeStyle="#8a74b0",te.lineWidth=2,te.beginPath(),te.moveTo(32,10),te.lineTo(32,256),te.stroke();let ge=new Ne(new an(.45,1.8),new bt({map:y(tn(xe)),transparent:!0,alphaTest:.2,side:Wt,roughness:.8}));return ge.position.set(.5,.8,-.2),ge.rotation.set(-.9,.3,-.6),ge.castShadow=!t,Z.add(ge),Z}let be=[],Ie=(W,Q,Z)=>{be.push({o:W||m.children[m.children.length-1],land:Q,port:Z})};Ie(Ve(0,0,1.1),[-5,-2.2],[-2.5,-4.7]),Ie(Ve(0,0,.7,.8),[-5.6,-1.4],[-1.8,-5.7]),Ie(P(0,0,6160266,"round"),[4.5,-2.4],[1.8,-4.6]),Ie(P(0,0,11561983,"erl",.8),[5.6,-1.1],[2.7,-5.7]),Ie(P(0,0,16751162,"round",.75),[-5.2,2.4],[0,4.6]),Ie(fe(0,0),[5,2.6],[2.6,4.5]);let xt=he(0,0);Ie(xt,[-3.4,-3.2],[.1,-5]),Ie(ue(0,0),[3.6,3.3],[1.5,5.6]),Ie(ne(0,0,.25),[-3.9,3],[-1.9,5]),Ie(J(0,0),[5.9,.7],[-2.9,3.9]);let ht=W=>{for(let Q of be){let[Z,xe]=W?Q.port:Q.land;Q.o.position.x=Z,Q.o.position.z=xe}},Kt=t?120:320,qt=new wt,Tn=new Float32Array(Kt*3),Hi=[];for(let W=0;W<Kt;W++)Tn[W*3]=(Math.random()-.5)*16,Tn[W*3+1]=Math.random()*5,Tn[W*3+2]=(Math.random()-.5)*10,Hi.push(Math.random()*9);qt.setAttribute("position",new Lt(Tn,3));let Rr=new Di(qt,new ui({map:y(Ls("255,230,200")),size:.09,transparent:!0,opacity:.55,blending:bn,depthWrite:!1}));m.add(Rr);let cn=160,Mi=new wt,ei=new Float32Array(cn*3),Wi=[];for(let W=0;W<cn;W++)ei[W*3+1]=-10,Wi.push({x:0,y:-10,z:0,vx:0,vy:0,vz:0,l:0});Mi.setAttribute("position",new Lt(ei,3));let Xi=new Di(Mi,new ui({map:y(Ls("230,200,255")),size:.13,opacity:.8,transparent:!0,blending:bn,depthWrite:!1,color:15323903}));m.add(Xi);let Ir=0,ti=(W,Q)=>{for(let Z=0;Z<W;Z++){let xe=Wi[Ir++%cn],te=Math.random()*Vt,Re=Math.random()*2.6;Object.assign(xe,{x:Math.cos(te)*Re,y:.6,z:.2+Math.sin(te)*Re*1.2,vx:Math.cos(te)*.6,vy:(1.2+Math.random()*2.4)*Q,vz:Math.sin(te)*.6,l:1.6+Math.random()*1.6})}},En={y0:15,y1:9.4,port:!1};function qi(){let W=r.clientWidth,Q=r.clientHeight;d.setSize(W,Q,!1),x.aspect=W/Q,x.fov=34,x.updateProjectionMatrix();let Z=3.95/(Math.tan(17*Math.PI/180)*x.aspect);En.port=x.aspect<.85,En.y1=Math.max(9.4,Z*.97),En.y0=En.y1+5.6,ht(x.aspect<.85)}qi(),addEventListener("resize",qi);let Fn=[{t:"Laissez-moi vous raconter une histoire\u2026",ev:"line1"},{t:"celle d\u2019un sorcier du nom de Tit,",ev:"tit"},{t:"et de ses deux petits cousins.",ev:"cousins"}],Yi=null,Pr=()=>{let W=window.speechSynthesis&&speechSynthesis.getVoices()||[],Q=W.filter(xe=>/^fr/i.test(xe.lang)),Z=["Thomas","Paul","Henri","Google fran\xE7ais","Daniel","Nicolas","Microsoft Paul","Am\xE9lie","Denise","Julie"];Yi=Q.find(xe=>Z.some(te=>xe.name.includes(te))&&/fr-FR/i.test(xe.lang))||Q.find(xe=>/fr-FR/i.test(xe.lang))||Q[0]||null};window.speechSynthesis&&(Pr(),speechSynthesis.addEventListener&&speechSynthesis.addEventListener("voiceschanged",Pr));let rt={line:-1,done:!1,endAt:null,frac:0,rows:0,t1:null,tTit:null,tCou:null};function Go(W){return h.textContent="",a.style.opacity="1",Fn[W].t.split(" ").map(Z=>{let xe=document.createElement("span");return xe.textContent=Z+" ",h.append(xe),xe})}function Ho(W,Q){let Z=Go(W);rt.line=W,i.event&&i.event(Fn[W].ev),W===0&&(rt.t1=O),Fn[W].ev==="tit"&&(rt.tTit=O),Fn[W].ev==="cousins"&&(rt.tCou=O);let xe=0;rt.frac=0;let te=ie=>{for(;xe<Math.min(ie,Z.length);xe++)Z[xe].classList.add("on");rt.frac=xe/Z.length},Re=()=>{Z.forEach((ie,ce)=>setTimeout(()=>{se||te(ce+1)},300*ce)),setTimeout(()=>{se||Q()},300*Z.length+1100)};if(!(window.speechSynthesis&&Yi&&!i.mute)){Re();return}let ge=new SpeechSynthesisUtterance(Fn[W].t.replace("\u2026","."));ge.voice=Yi,ge.lang=Yi.lang,ge.rate=.88,ge.pitch=.86,ge.volume=1;let Ue=!1,it=!1;ge.onboundary=ie=>{if(ie.name&&ie.name!=="word")return;Ue=!0;let ce=Fn[W].t.slice(0,ie.charIndex+1).split(" ").length;te(ce)},ge.onend=()=>{it||(it=!0,te(Z.length),setTimeout(()=>{se||Q()},650))},ge.onerror=()=>{it||(it=!0,Re())},setTimeout(()=>{Ue||Z.forEach((ie,ce)=>setTimeout(()=>{Ue||te(ce+1)},260*ce))},400),setTimeout(()=>{!it&&!se&&(it=!0,te(Z.length),Q())},9e3),speechSynthesis.speak(ge)}function M(){let W=rt.line+1;if(W>=Fn.length){rt.done=!0,rt.endAt=Math.max(O+1.8,(rt.tCou||O)+6.2);return}Ho(W,M)}let U={l:0,r:0},O=0,k=performance.now(),N=!1,se=!1,me=0,Me=-1,ve={glow:0,open:0,page:0},Pe=document.createElement("div");Pe.className="gate";let ke=document.createElement("h1");ke.textContent="Scribble Wizards";let we=document.createElement("button");we.type="button",we.textContent="\u25B6 \xC9couter l\u2019histoire";let et=document.createElement("small");et.textContent="Monte le son \u{1F50A}",Pe.append(ke,we,et);function at(){if(!N&&(N=!0,i.start&&i.start(),Pe.style.opacity="0",setTimeout(()=>Pe.remove(),800),l.style.opacity="0",O=0,window.speechSynthesis))try{speechSynthesis.cancel()}catch{}}i.gate?(r.append(Pe),we.addEventListener("click",at),setTimeout(()=>we.focus(),50),l.style.opacity="0.35"):setTimeout(at,30);function yt(W){if(!se){if(se=!0,window.speechSynthesis)try{speechSynthesis.cancel()}catch{}i.event&&i.event(W==="skip"?"skip":"end"),r.style.opacity="0",setTimeout(()=>{cancelAnimationFrame(me),removeEventListener("resize",qi),removeEventListener("keydown",St,!0),m.traverse(Q=>{Q.geometry&&Q.geometry.dispose();let Z=Q.material;Z&&(Array.isArray(Z)?Z:[Z]).forEach(xe=>{for(let te in xe)xe[te]&&xe[te].isTexture&&xe[te].dispose();xe.dispose()})}),p.forEach(Q=>Q.dispose&&Q.dispose()),g.dispose(),d.dispose();try{d.forceContextLoss()}catch{}r.remove(),s.remove(),e(W)},950)}}u.addEventListener("click",()=>yt("skip"));let St=W=>{W.key==="Escape"?(W.preventDefault(),W.stopPropagation(),yt("skip")):!N&&(W.key==="Enter"||W.key===" ")&&(W.preventDefault(),at())};addEventListener("keydown",St,!0);let ft=new L;function De(W){me=requestAnimationFrame(De);let Q=Math.min(.05,(W-k)/1e3);k=W,N&&(O+=Q);let Z=W/1e3;Be.uniforms.uTime.value=Z;for(let ie of ee)ie.L.intensity=ie.base*(.86+.1*Math.sin(Z*9+ie.ph)+.06*Math.sin(Z*23+ie.ph*2));for(let ie of Te)ie.scale.y=1+.08*Math.sin(Z*14+ie.id);for(let ie of ze)ie.sd.forEach((ce,Et)=>{ce.y+=ce.v*Q,ce.y>ie.top&&(ce.y=.05,ce.a=Math.random()*Vt,ce.r=Math.random()*.28),ie.arr[Et*3]=Math.cos(ce.a)*ce.r,ie.arr[Et*3+1]=ce.y,ie.arr[Et*3+2]=Math.sin(ce.a)*ce.r}),ie.geo.attributes.position.needsUpdate=!0;for(let ie=0;ie<Kt;ie++)Tn[ie*3+1]+=Math.sin(Z*.4+Hi[ie])*.002+.0015,Tn[ie*3]+=Math.cos(Z*.3+Hi[ie])*.002,Tn[ie*3+1]>5&&(Tn[ie*3+1]=0);qt.attributes.position.needsUpdate=!0,xt.userData.rings.forEach((ie,ce)=>{ie.rotation.x=Z*(.3+ce*.17),ie.rotation.y=Z*(.21+ce*.11)});let xe=jn(O,2,3.5)*(rt.endAt,1),te=jn(O,3,4.8);D.material.opacity=xe*(.72+.18*Math.sin(Z*2.2)),b.material.opacity=xe*.22,C.rotation.z=D.rotation.z=O*.03,xe>0&&!ve.glow&&(ve.glow=1,i.event&&i.event("glow")),K.rotation.z=te*Math.PI,K.position.y=Y+Math.sin(te*Math.PI)*.25;for(let ie of Qe)ie.visible=te<.5;Ee.position.y=Un(Y,-.02,te),Ee.scale.set(Un(1,.4,te),1,Un(1,.25,te)),te>0&&!ve.open&&(ve.open=1,i.event&&i.event("open"),ti(90,1)),q.intensity=te*1.4*(.85+.15*Math.sin(Z*3)),qe.position.x=Un(-_/2,0,te),w.forEach((ie,ce)=>{let Et=jn(O,3.6+ce*.32,4.4+ce*.32);ie.piv.visible=Et>0&&Et<1,ie.piv.rotation.z=Et*Math.PI;let Ft=ie.g.attributes.position,pn=Math.sin(Et*Math.PI)*.5;for(let mn=0;mn<Ft.count;mn++){let Bt=ie.base[mn*3],$i=(Bt+(_-.1)/2)/(_-.1);Ft.setZ(mn,-pn*Math.sin($i*Math.PI*.9)*$i)}Ft.needsUpdate=!0,Et>.05&&Me<ce&&(Me=ce,i.event&&i.event("page"))});{let ie=Ps.start,ce=Ps.count,Et=rt.line<0?0:rt.done?Ps.total:ie[rt.line]+ce[rt.line]*rt.frac;rt.rows+=(Et-rt.rows)*Math.min(1,Q*5);let Ft=fc=>fc==null?0:O-fc,pn={frame:jn(O,4.3,6.4),cap:jn(O,5,7.4),rows:rt.rows,quill:rt.done&&Math.abs(rt.rows-Ps.total)<.05?0:1},mn=Ft(rt.tCou),Bt={frame:jn(O,4.5,6.6),box:jn(O,4.9,6.6),sky:Ds(Ft(rt.t1)/2.6,0,1),tit:Ds(Ft(rt.tTit)/2.8,0,1),kidsLine:Ds(mn/2.2,0,1),kidsColor:Ds((mn-1.6)/2.4,0,1),caption:Ds((mn-3.6)/1.8,0,1)},$i=pn.frame<1||pn.cap<1||Math.abs(rt.rows-Et)>.01||pn.rows>0&&pn.rows<Ps.total,Lr=Bt.frame<1||Bt.sky>0&&Bt.sky<1||Bt.tit>0&&Bt.tit<1||Bt.kidsLine>0&&Bt.kidsLine<1||Bt.kidsColor>0&&Bt.kidsColor<1||Bt.caption>0&&Bt.caption<1;O>4.2&&(U.l+=Q,U.r+=Q,U.l>($i?.05:.12)&&(U.l=0,I.getContext("2d").drawImage(zo(pn,Z),0,0),Ye.needsUpdate=!0),U.r>(Lr?.05:.2)&&(U.r=0,je.getContext("2d").drawImage(ko(Bt,i.drawWiz,Z),0,0),ct.needsUpdate=!0))}O>5.2&&rt.line<0&&M();for(let ie=0;ie<cn;ie++){let ce=Wi[ie];ce.l>0?(ce.l-=Q,ce.vy-=.6*Q,ce.x+=ce.vx*Q,ce.y+=ce.vy*Q,ce.z+=ce.vz*Q):ce.y=-10,ei[ie*3]=ce.x,ei[ie*3+1]=ce.y,ei[ie*3+2]=ce.z}Mi.attributes.position.needsUpdate=!0,te>.2&&te<1&&Math.random()<.5&&ti(2,.7),O>5&&Math.random()<.08&&ti(1,.5);let Re=jn(O,0,7.5),ge=rt.endAt?jn(O,rt.endAt,rt.endAt+1.8):0,Ue=Un(En.y0,En.y1,Re),it=Ue*.36;x.position.set(Un(Math.sin(Z*.15)*.15,1.45,ge),Un(Ue,1.6,ge*ge),Un(it,.3,ge)),x.lookAt(ft.set(Un(0,1.45,ge),0,Un(En.port?1.1:.35,.2,ge))),ge>.05&&(h.style.opacity=String(Math.max(0,1-ge*3)),a.style.opacity=h.style.opacity),ge>.75&&(l.style.opacity=String((ge-.75)*4),l.style.background="radial-gradient(ellipse at 50% 50%,#f8eed6 35%,#e9cf98 100%)",l.style.transition="none"),rt.endAt&&O>rt.endAt+1.9&&yt("end"),d.render(m,x)}me=requestAnimationFrame(De),i.debug&&Object.assign(i.debug,{seek:W=>{N||at(),O=W},info:()=>({calls:d.info.render.calls,tris:d.info.render.triangles,px:d.domElement.width+"x"+d.domElement.height}),finish:yt,page:(W,Q,Z)=>(W<0?zo(Q,Z||0):ko(Q,i.drawWiz,Z||0)).toDataURL("image/jpeg",.9)})}window.SWIntro={play:Xm};})();
