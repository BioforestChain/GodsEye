import { Component, EventEmitter, Input, Output } from '@angular/core'

import './search-page.scss'
let globalHistories = []

@Component({
  selector: 'search-page',
  templateUrl: 'search-page.html',
})
export class SearchPage {
  searchQuery = ''
  searchHistories = globalHistories
  @Output() search = new EventEmitter<string>()
  @Output() cancel = new EventEmitter()
  removeSearchHistoryItem(item: string) {
    const idx = this.searchHistories.findIndex((x) => x === item)
    if (idx >= 0) {
      this.searchHistories.splice(idx, 1)
    }
  }
  handleSearchValueChange(e) {
    this.searchQuery = e.detail.value
  }
  submitSearch(query?: string) {
    this.searchQuery = query || this.searchQuery.trim()
    if (!this.searchQuery || this.searchQuery.length === 0) {
      this.cancel.emit()
      return
    }
    const idx = this.searchHistories.findIndex((x) => x === this.searchQuery)
    if (idx < 0) {
      this.searchHistories.splice(0, 0, this.searchQuery).slice(0, 20)
    } else {
      const v = this.searchHistories[0]
      this.searchHistories[0] = this.searchQuery
      this.searchHistories[idx] = v
    }
    this.search.emit(this.searchQuery)
  }
}
