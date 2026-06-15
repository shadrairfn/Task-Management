<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>
    <p align="center">
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
<a href="https://circleci.com/gh/nestjs/nest" target="_blank"><img src="https://img.shields.io/circleci/build/github/nestjs/nest/master" alt="CircleCI" /></a>
<a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord"/></a>
<a href="https://opencollective.com/nest#backer" target="_blank"><img src="https://opencollective.com/nest/backers/badge.svg" alt="Backers on Open Collective" /></a>
<a href="https://opencollective.com/nest#sponsor" target="_blank"><img src="https://opencollective.com/nest/sponsors/badge.svg" alt="Sponsors on Open Collective" /></a>
  <a href="https://paypal.me/kamilmysliwiec" target="_blank"><img src="https://img.shields.io/badge/Donate-PayPal-ff3f59.svg" alt="Donate us"/></a>
    <a href="https://opencollective.com/nest#sponsor"  target="_blank"><img src="https://img.shields.io/badge/Support%20us-Open%20Collective-41B883.svg" alt="Support us"></a>
  <a href="https://twitter.com/nestframework" target="_blank"><img src="https://img.shields.io/twitter/follow/nestframework.svg?style=social&label=Follow" alt="Follow us on Twitter"></a>
</p>
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

## Description

[Nest](https://github.com/nestjs/nest) framework TypeScript starter repository.

## Pola Arsitektur & Desain (Architectural & Design Patterns)

Proyek ini dibangun menggunakan **NestJS** dan **Prisma ORM**, yang menerapkan beberapa pola desain (design patterns) standar industri untuk memastikan kode modular, mudah diuji (testable), aman, dan mudah dipelihara (scalable). Berikut adalah penjelasan mengapa pola-pola tersebut digunakan:

### 1. Modular Architecture (Modul)
Aplikasi dibagi menjadi modul-modul independen seperti `AuthModule`, `TasksModule`, dan `PrismaModule`.
- **Mengapa?** Modul membatasi ruang lingkup (encapsulation) fitur. Setiap modul mengelompokkan pengontrol (controllers), penyedia layanan (providers/services), dan dependency lainnya yang saling terkait. Ini mencegah penumpukan kode dalam satu file besar dan mempermudah kerja tim paralel.

### 2. Controller-Service Pattern (Separation of Concerns)
Pemisahan tanggung jawab secara jelas antara penanganan permintaan HTTP dan logika bisnis:
- **Controller** (`tasks.controller.ts`, `auth.controller.ts`): Bertanggung jawab menerima request, melakukan pemetaan URL/HTTP method, serta mengembalikan response HTTP.
- **Service** (`tasks.service.ts`, `auth.service.ts`): Menyimpan logika bisnis inti dan berinteraksi dengan database melalui Prisma.
- **Mengapa?** Mencegah controller menjadi terlalu gemuk (*fat controllers*). Dengan memisahkan logika bisnis ke dalam service, kita dapat menggunakan kembali logika tersebut di tempat lain dan mempermudah penulisan unit test.

### 3. Dependency Injection (DI) & Inversion of Control (IoC)
NestJS menggunakan DI container untuk mengelola instansiasi class. Sebagai contoh, `PrismaService` diinjeksikan ke dalam `TasksService` melalui constructor.
- **Mengapa?** DI mengurangi ketergantungan antar-class secara langsung (decoupling). Ini memudahkan kita untuk melakukan mocking (simulasi) database/service lain saat menulis pengujian otomatis (automated testing).

### 4. Data Transfer Object (DTO) & Validation
Menggunakan DTO (`CreateTaskDto`, `UpdateTaskDto`, dll.) bersama dengan `class-validator`.
- **Mengapa?** Menjamin bahwa data yang masuk ke server memiliki struktur dan tipe data yang valid sebelum diproses oleh logika bisnis. Ini bertindak sebagai gerbang keamanan pertama aplikasi.

### 5. Data Access Layer / ORM (Prisma)
Prisma digunakan sebagai ORM untuk berinteraksi dengan database SQLite.
- **Mengapa?** Memberikan keamanan tipe data penuh (*type-safety*) yang terintegrasi dengan TypeScript. Prisma meminimalkan penulisan query SQL manual yang rawan terhadap serangan *SQL Injection*, serta mempercepat proses pengembangan dengan fitur migrasi otomatis.

### 6. Strategy & Guard Pattern (Security)
Menggunakan `JwtAuthGuard` dan `JwtStrategy` untuk memproteksi endpoint.
- **Mengapa?** Memisahkan logika autentikasi dan otorisasi dari logika bisnis utama. Guard bertindak sebagai middleware yang memfilter request sebelum mencapai controller, memastikan hanya user terautentikasi yang dapat mengakses resource mereka sendiri.

## Project setup

```bash
$ npm install
```

## Compile and run the project

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

## Run tests

```bash
# unit tests
$ npm run test

# e2e tests
$ npm run test:e2e

# test coverage
$ npm run test:cov
```
