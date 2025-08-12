This is a new project im working on. I call it life sim, its still in the early stages of development as of writing this readme I just got done with a raycasting system im half happy about. 

## Getting Started

This being a typescript project you're going to need all of the things js needs to run which isn't much since im running this in the browser instead of using node. However you are going to need npx you can find numerous tutorials online on how to set that up.

In order to run this program you are going to need a type script environment.  
You're going to have to install typescript from this link [https://www.typescriptlang.org/download/](https://www.typescriptlang.org/download/)  

After typescript is installed run:

```bash
npx tsc --init
```

This will get your environment ready to use typescript. Actually im not really sure if this is needed since I have the tsconfig.json already setup butttt, just do it anyways. Once that is done run:

```bash
tsc
```

thats right just straight tsc. This will compile all of the .ts files in the  project into valid JS after that we can now run:

```bash
npx parcel public/index.html
```

This will start the project on localhost:1234 after you load up your favorite browser go to [http://localhost:1234/](http://localhost:1234/) and you will see it running locally in your browser. 

Have as much fun playing with and building on this as I have!!