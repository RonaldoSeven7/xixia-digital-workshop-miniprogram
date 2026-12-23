Component({
  externalClasses: ['custom-class'],
  properties: {
    src: {
      type: String,
      value: ''
    },
    mode: {
      type: String,
      value: 'aspectFill'
    },
    width: {
      type: String,
      value: '100%'
    },
    height: {
      type: String,
      value: '100%'
    },
    lazyLoad: {
      type: Boolean,
      value: true
    },
    showMenuByLongpress: {
      type: Boolean,
      value: false
    }
  },

  data: {
    loaded: false,
    error: false
  },

  methods: {
    onLoad(e: any) {
      this.setData({
        loaded: true,
        error: false
      });
      this.triggerEvent('load', e);
    },
    onError(e: any) {
      this.setData({
        loaded: false,
        error: true
      });
      this.triggerEvent('error', e);
    }
  }
});
