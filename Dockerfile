FROM node:18
LABEL authors="EzVortex"

WORKDIR /usr/src/app

COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile

COPY . .
RUN yarn build

CMD ["sh", "-c", "yarn build && node dist/main.js"]
