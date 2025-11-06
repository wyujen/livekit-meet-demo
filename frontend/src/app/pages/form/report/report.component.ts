import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { MarkdownModule, MarkdownService } from 'ngx-markdown';

@Component({
  selector: 'app-report',
  standalone: true,
  imports: [
    CommonModule,
    MarkdownModule
  ],
  templateUrl: './report.component.html',
  styleUrl: './report.component.scss'
})
export class ReportComponent {
markdownText = `markdown
# 會議標題

## 日期
2025年5月12日

## 與會者
多位與會者

## 關鍵要點
- 與會者提到目前的工作安排非常繁忙。

## 決策
- 本次會議中無明確決策。

## 行動項目
- 本次會議中無具體行動項目。
`
  
  
    constructor(
      private markdownService: MarkdownService
    ) {
  
    }

}
