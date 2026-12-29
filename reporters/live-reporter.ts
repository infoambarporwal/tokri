import type { FullConfig, FullResult, Reporter, Suite, TestCase, TestResult } from '@playwright/test/reporter';
import path from 'node:path';

/** Prints one JSON line per event. server.mjs forwards them to the Test runner page. */
export default class LiveReporter implements Reporter {
  private say(message: object) { process.stdout.write('@@' + JSON.stringify(message) + '\n'); }

  onBegin(_config: FullConfig, suite: Suite) { this.say({ type: 'begin', total: suite.allTests().length }); }

  onTestEnd(test: TestCase, result: TestResult) {
    if (result.status !== 'passed' && result.retry < test.retries) return; // it will be tried again
    this.say({
      type: 'test', title: test.title, status: result.status, ms: result.duration,
      file: path.relative('tests', test.location.file).replaceAll('\\', '/'),
      project: test.parent.project()?.name,
      error: result.error?.message?.replace(/\u001b\[[0-9;]*m/g, '').slice(0, 900),
    });
  }

  onError(error: { message?: string }) { process.stderr.write((error.message ?? 'Unknown error') + '\n'); }

  onEnd(result: FullResult) { this.say({ type: 'end', status: result.status, ms: result.duration }); }

  printsToStdio() { return true; }
}
